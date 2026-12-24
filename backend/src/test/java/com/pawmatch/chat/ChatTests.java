package com.pawmatch.chat;

import java.lang.reflect.Type;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import com.pawmatch.Fixtures;
import com.pawmatch.TestcontainersConfiguration;
import com.pawmatch.account.Owner;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.messaging.simp.stomp.StompFrameHandler;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

/**
 * Talks to the running server over real HTTP and WebSocket connections, as a browser does. It has its
 * own context because MockMvc's csrf() replaces the CSRF token store that real requests rely on.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import({ TestcontainersConfiguration.class, Fixtures.class })
class ChatTests {

	@LocalServerPort
	int port;

	@Autowired
	Fixtures fixtures;

	private final HttpClient http = HttpClient.newHttpClient();

	private Browser asha;

	private Browser ben;

	private Browser stranger;

	private String messagesUrl;

	private BlockingQueue<String> bensEvents;

	private BlockingQueue<String> ashasEvents;

	@BeforeEach
	void matchTwoPets() throws Exception {
		Owner ashaOwner = fixtures.owner();
		Owner benOwner = fixtures.owner();
		Long ashasPet = fixtures.pet(ashaOwner, "Beagle", Fixtures.CALM);
		Long bensPet = fixtures.pet(benOwner, "Pug", Fixtures.CALM);
		asha = new Browser(ashaOwner);
		ben = new Browser(benOwner);
		stranger = new Browser(fixtures.owner());
		bensEvents = ben.listen();
		ashasEvents = asha.listen();

		ben.post("/api/pets/%d/swipes".formatted(bensPet), "{\"targetId\": %d, \"liked\": true}".formatted(ashasPet));
		String result = asha
			.post("/api/pets/%d/swipes".formatted(ashasPet), "{\"targetId\": %d, \"liked\": true}".formatted(bensPet))
			.body();
		messagesUrl = "/api/matches/%s/messages".formatted(result.replaceAll("^\\{\"match\":\\{\"id\":(\\d+).*", "$1"));
	}

	@Test
	void pushesMatchesAndMessagesToTheOtherOwner() throws Exception {
		assertThat(bensEvents.poll(5, TimeUnit.SECONDS)).contains("\"type\":\"MATCH\"", "\"name\":\"Beagle\"")
			.doesNotContain("ownerId", "\"coat\":null");
		// Asha made the match, so only her other tabs need telling.
		assertThat(ashasEvents.poll(5, TimeUnit.SECONDS)).contains("\"type\":\"REFRESH\"");

		assertThat(asha.post(messagesUrl, "{\"body\": \" Park at 5? 🐾 \"}").statusCode()).isEqualTo(201);

		assertThat(bensEvents.poll(5, TimeUnit.SECONDS)).contains("\"type\":\"MESSAGE\"", "\"body\":\"Park at 5? 🐾\"");
		assertThat(ben.get(messagesUrl).body()).contains("Park at 5? 🐾");
		assertThat(ben.get("/api/messages/latest").body()).contains("Park at 5? 🐾");
	}

	@Test
	void pagesBackThroughHistory() throws Exception {
		for (int i = 1; i <= 51; i++) {
			asha.post(messagesUrl, "{\"body\": \"note %d.\"}".formatted(i));
		}
		String newest = ben.get(messagesUrl).body();
		assertThat(newest).contains("note 2.", "note 51.").doesNotContain("\"note 1.\"");
		String firstId = newest.replaceAll("^.*?\"id\":(\\d+).*", "$1");
		assertThat(ben.get(messagesUrl + "?before=" + firstId).body()).contains("\"note 1.\"").doesNotContain("note 2.");
	}

	@Test
	void keepsStrangersOut() throws Exception {
		asha.post(messagesUrl, "{\"body\": \"private\"}");

		assertThat(stranger.get(messagesUrl).statusCode()).isEqualTo(404);
		assertThat(stranger.post(messagesUrl, "{\"body\": \"hi\"}").statusCode()).isEqualTo(404);
		assertThat(stranger.get("/api/messages/latest").body()).isEqualTo("[]");
		assertThat(asha.post(messagesUrl, "{\"body\": \"  \"}").statusCode()).isEqualTo(400);
	}

	@Test
	void remembersWhatEachOwnerHasRead() throws Exception {
		String first = idOf(ben.post(messagesUrl, "{\"body\": \"hi\"}"));
		String second = idOf(ben.post(messagesUrl, "{\"body\": \"there\"}"));
		String readUrl = messagesUrl.replace("/messages", "/read");
		assertThat(asha.get("/api/matches").body()).contains("\"readUpTo\":0");

		assertThat(asha.put(readUrl, "{\"messageId\": %s}".formatted(second)).statusCode()).isEqualTo(204);
		assertThat(Stream.generate(this::nextForAsha).limit(4)).last().asString()
			.contains("\"type\":\"READ\"", "\"messageId\":" + second);
		// An older tab catching up must not make newer messages unread again.
		asha.put(readUrl, "{\"messageId\": %s}".formatted(first));

		assertThat(asha.get("/api/matches").body()).contains("\"readUpTo\":" + second);
		assertThat(ben.get("/api/matches").body()).contains("\"readUpTo\":0");
		assertThat(stranger.put(readUrl, "{\"messageId\": %s}".formatted(second)).statusCode()).isEqualTo(404);
	}

	@Test
	void blockingEndsTheChatForBothOwners() throws Exception {
		asha.post(messagesUrl, "{\"body\": \"hello\"}");
		bensEvents.poll(5, TimeUnit.SECONDS);
		bensEvents.poll(5, TimeUnit.SECONDS);

		assertThat(ben.post(messagesUrl.replace("/messages", "/block"), "").statusCode()).isEqualTo(204);

		assertThat(bensEvents.poll(5, TimeUnit.SECONDS)).contains("\"type\":\"REFRESH\"");
		for (Browser owner : List.of(asha, ben)) {
			assertThat(owner.post(messagesUrl, "{\"body\": \"still there?\"}").statusCode()).isEqualTo(404);
			assertThat(owner.get(messagesUrl).statusCode()).isEqualTo(404);
			assertThat(owner.get("/api/matches").body()).isEqualTo("[]");
			assertThat(owner.get("/api/messages/latest").body()).isEqualTo("[]");
		}
	}

	/** Asha hears about her match and Ben's two messages before anything else. */
	private String nextForAsha() {
		try {
			return ashasEvents.poll(5, TimeUnit.SECONDS);
		}
		catch (InterruptedException e) {
			throw new IllegalStateException(e);
		}
	}

	private static String idOf(HttpResponse<String> message) {
		return message.body().replaceAll("^.*?\"id\":(\\d+).*", "$1");
	}

	@Test
	void socketRefusesAnonymousForeignAndForgedTraffic() throws Exception {
		assertThatExceptionOfType(ExecutionException.class)
			.isThrownBy(() -> connect(new WebSocketHttpHeaders(), new Handler()));

		WebSocketHttpHeaders foreign = stranger.headers();
		foreign.setOrigin("https://evil.example");
		assertThatExceptionOfType(ExecutionException.class).isThrownBy(() -> connect(foreign, new Handler()));

		bensEvents.poll(5, TimeUnit.SECONDS);
		for (String destination : List.of("/user/" + ben.ownerId + "/queue/events", "/queue/events")) {
			Handler handler = new Handler();
			StompSession session = connect(stranger.headers(), handler);
			session.send(destination, "forged".getBytes(StandardCharsets.UTF_8));
			handler.closed.get(5, TimeUnit.SECONDS);
		}
		assertThat(bensEvents.poll(500, TimeUnit.MILLISECONDS)).isNull();

		Handler handler = new Handler();
		connect(stranger.headers(), handler).subscribe("/queue/**", handler);
		handler.closed.get(5, TimeUnit.SECONDS);
	}

	private StompSession connect(WebSocketHttpHeaders headers, Handler handler) throws Exception {
		return new WebSocketStompClient(new StandardWebSocketClient())
			.connectAsync("ws://localhost:" + port + "/ws", headers, handler)
			.get(5, TimeUnit.SECONDS);
	}

	private static final class Handler extends StompSessionHandlerAdapter {

		final BlockingQueue<String> events = new LinkedBlockingQueue<>();

		final CompletableFuture<Void> closed = new CompletableFuture<>();

		@Override
		public Type getPayloadType(StompHeaders headers) {
			return byte[].class;
		}

		@Override
		public void handleFrame(StompHeaders headers, Object payload) {
			if (headers.getSubscription() != null) {
				events.add(new String((byte[]) payload, StandardCharsets.UTF_8));
			}
		}

		@Override
		public void handleTransportError(StompSession session, Throwable exception) {
			closed.complete(null);
		}

	}

	/** One signed-in owner with their cookies. */
	private final class Browser {

		final Long ownerId;

		private final Map<String, String> cookies = new HashMap<>();

		Browser(Owner owner) throws Exception {
			this.ownerId = owner.getId();
			get("/api/auth/me");
			HttpResponse<String> login = send(HttpRequest.newBuilder()
				.header("Content-Type", "application/x-www-form-urlencoded")
				.POST(HttpRequest.BodyPublishers.ofString("email=%s&password=%s".formatted(owner.getEmail(),
						Fixtures.PASSWORD.replace(" ", "+")))),
					"/api/auth/login");
			assertThat(login.statusCode()).as("sign-in %s", login).isEqualTo(204);
			assertThat(get("/api/auth/me").statusCode()).isEqualTo(200);
		}

		HttpResponse<String> get(String path) throws Exception {
			return send(HttpRequest.newBuilder().GET(), path);
		}

		HttpResponse<String> post(String path, String json) throws Exception {
			return send(HttpRequest.newBuilder()
				.header("Content-Type", "application/json")
				.POST(HttpRequest.BodyPublishers.ofString(json)), path);
		}

		HttpResponse<String> put(String path, String json) throws Exception {
			return send(HttpRequest.newBuilder()
				.header("Content-Type", "application/json")
				.PUT(HttpRequest.BodyPublishers.ofString(json)), path);
		}

		BlockingQueue<String> listen() throws Exception {
			Handler handler = new Handler();
			connect(headers(), handler).subscribe("/user/queue/events", handler);
			// The broker registers a subscription a moment after the call returns.
			TimeUnit.MILLISECONDS.sleep(300);
			return handler.events;
		}

		WebSocketHttpHeaders headers() {
			WebSocketHttpHeaders headers = new WebSocketHttpHeaders();
			headers.add("Cookie", cookieHeader());
			return headers;
		}

		private HttpResponse<String> send(HttpRequest.Builder request, String path) throws Exception {
			request.uri(URI.create("http://localhost:" + port + path));
			if (!cookies.isEmpty()) {
				request.header("Cookie", cookieHeader());
			}
			if (cookies.containsKey("XSRF-TOKEN")) {
				request.header("X-XSRF-TOKEN", cookies.get("XSRF-TOKEN"));
			}
			HttpResponse<String> response = http.send(request.build(), HttpResponse.BodyHandlers.ofString());
			for (String cookie : response.headers().allValues("Set-Cookie")) {
				String[] pair = cookie.split(";", 2)[0].split("=", 2);
				if (pair[1].isEmpty()) {
					cookies.remove(pair[0]);
				}
				else {
					cookies.put(pair[0], pair[1]);
				}
			}
			return response;
		}

		private String cookieHeader() {
			return cookies.entrySet().stream().map(c -> c.getKey() + "=" + c.getValue()).collect(Collectors.joining("; "));
		}

	}

}
