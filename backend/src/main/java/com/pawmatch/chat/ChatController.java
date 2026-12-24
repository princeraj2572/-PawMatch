package com.pawmatch.chat;

import java.util.Collections;
import java.util.List;

import com.pawmatch.account.CurrentOwner;
import com.pawmatch.match.Match;
import com.pawmatch.match.MatchRepository;
import com.pawmatch.realtime.Delivery;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Limit;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
@Transactional
class ChatController {

	private static final int PAGE_SIZE = 50;

	private final MessageRepository messages;

	private final MatchRepository matches;

	private final ApplicationEventPublisher events;

	ChatController(MessageRepository messages, MatchRepository matches, ApplicationEventPublisher events) {
		this.messages = messages;
		this.matches = matches;
		this.events = events;
	}

	record MessageForm(@NotBlank(message = "Write a message first") @Size(max = 1000,
			message = "Use 1,000 characters or fewer") String body) {
	}

	record ReadForm(@NotNull Long messageId) {
	}

	/** One page of the conversation, oldest first, ending just before the given message. */
	@GetMapping("/matches/{matchId}/messages")
	List<Message> history(@CurrentOwner Long ownerId, @PathVariable Long matchId,
			@RequestParam(defaultValue = "" + Long.MAX_VALUE) Long before) {
		match(matchId, ownerId);
		List<Message> page = messages.findByMatchIdAndIdLessThanOrderByIdDesc(matchId, before, Limit.of(PAGE_SIZE));
		Collections.reverse(page);
		return page;
	}

	@GetMapping("/messages/latest")
	List<Message> latest(@CurrentOwner Long ownerId) {
		return messages.findLatestForOwner(ownerId);
	}

	@PostMapping("/matches/{matchId}/messages")
	@ResponseStatus(HttpStatus.CREATED)
	Message send(@CurrentOwner Long ownerId, @PathVariable Long matchId, @Valid @RequestBody MessageForm form) {
		Match match = match(matchId, ownerId);
		Message message = messages.save(new Message(matchId, ownerId, form.body().strip()));
		// The sender gets it too, so their other tabs stay in step.
		events.publishEvent(new Delivery(match.getPetA().getOwner().getId(), "MESSAGE", message));
		events.publishEvent(new Delivery(match.getPetB().getOwner().getId(), "MESSAGE", message));
		return message;
	}

	record Read(Long matchId, Long messageId) {
	}

	/** Marks everything up to and including one message as read by this owner. */
	@PutMapping("/matches/{matchId}/read")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void read(@CurrentOwner Long ownerId, @PathVariable Long matchId, @Valid @RequestBody ReadForm form) {
		match(matchId, ownerId).markRead(ownerId, form.messageId());
		events.publishEvent(new Delivery(ownerId, "READ", new Read(matchId, form.messageId())));
	}

	private Match match(Long matchId, Long ownerId) {
		return matches.findForOwner(matchId, ownerId)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
	}

}
