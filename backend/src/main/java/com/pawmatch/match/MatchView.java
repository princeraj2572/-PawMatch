package com.pawmatch.match;

import java.time.Instant;

import com.pawmatch.pet.PetView;

/** A match as one of its two owners sees it. */
public record MatchView(Long id, PetView myPet, PetView theirPet, Compatibility compatibility, long readUpTo,
		Instant createdAt) {

	public static MatchView of(Match match, Long ownerId) {
		boolean mineIsA = match.getPetA().isOwnedBy(ownerId);
		return new MatchView(match.getId(), PetView.of(mineIsA ? match.getPetA() : match.getPetB()),
				PetView.of(mineIsA ? match.getPetB() : match.getPetA()),
				Compatibility.between(match.getPetA(), match.getPetB()), match.readUpTo(ownerId),
				match.getCreatedAt());
	}

}
