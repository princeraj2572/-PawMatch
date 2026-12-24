package com.pawmatch.realtime;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessageType;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * The socket only carries events from the server to an owner. Browsers send through the REST API,
 * where every request is checked, so anything but a subscription to one's own events is refused.
 */
// shortcut: the broker lives in this process, switch to a broker relay before running more than one instance
@Configuration
@EnableWebSocketMessageBroker
class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

	private final TaskScheduler heartbeats;

	WebSocketConfig(@Lazy @Qualifier("messageBrokerTaskScheduler") TaskScheduler heartbeats) {
		this.heartbeats = heartbeats;
	}

	@Override
	public void registerStompEndpoints(StompEndpointRegistry registry) {
		// The handshake uses the session cookie. Only same-origin pages may open it, which is the default.
		registry.addEndpoint("/ws");
	}

	@Override
	public void configureMessageBroker(MessageBrokerRegistry registry) {
		registry.enableSimpleBroker("/queue")
			.setTaskScheduler(heartbeats)
			.setHeartbeatValue(new long[] { 10_000, 10_000 });
	}

	@Override
	public void configureClientInboundChannel(ChannelRegistration registration) {
		registration.interceptors(new ChannelInterceptor() {
			@Override
			public Message<?> preSend(Message<?> message, MessageChannel channel) {
				SimpMessageType type = SimpMessageHeaderAccessor.getMessageType(message.getHeaders());
				String destination = SimpMessageHeaderAccessor.getDestination(message.getHeaders());
				if (type == SimpMessageType.MESSAGE
						|| type == SimpMessageType.SUBSCRIBE && !"/user/queue/events".equals(destination)) {
					throw new MessagingException(message, "Not allowed");
				}
				return message;
			}
		});
	}

}
