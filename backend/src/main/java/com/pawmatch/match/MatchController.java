package com.pawmatch.match;

import java.util.List;

import com.pawmatch.account.CurrentOwner;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
class MatchController {

	private final MatchService service;

	MatchController(MatchService service) {
		this.service = service;
	}

	record SwipeForm(@NotNull Long targetId, @NotNull Boolean liked) {
	}

	record SwipeResult(MatchView match) {
	}

	@GetMapping("/pets/{petId}/deck")
	List<MatchService.Candidate> deck(@CurrentOwner Long ownerId, @PathVariable Long petId) {
		return service.deck(ownerId, petId);
	}

	@PostMapping("/pets/{petId}/swipes")
	SwipeResult swipe(@CurrentOwner Long ownerId, @PathVariable Long petId, @Valid @RequestBody SwipeForm form) {
		return new SwipeResult(service.swipe(ownerId, petId, form.targetId(), form.liked()));
	}

	@PostMapping("/matches/{matchId}/block")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void block(@CurrentOwner Long ownerId, @PathVariable Long matchId) {
		service.block(ownerId, matchId);
	}

	@GetMapping("/matches")
	List<MatchView> matches(@CurrentOwner Long ownerId) {
		return service.matches(ownerId);
	}

}
