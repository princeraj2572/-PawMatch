package com.pawmatch.match;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.pawmatch.pet.Pet;
import com.pawmatch.pet.PetRepository;
import com.pawmatch.pet.PetView;
import com.pawmatch.realtime.Delivery;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
class MatchService {

	private static final int DECK_SIZE = 20;

	private final PetRepository pets;

	private final SwipeRepository swipes;

	private final MatchRepository matches;

	private final BlockRepository blocks;

	private final ApplicationEventPublisher events;

	MatchService(PetRepository pets, SwipeRepository swipes, MatchRepository matches, BlockRepository blocks,
			ApplicationEventPublisher events) {
		this.pets = pets;
		this.swipes = swipes;
		this.matches = matches;
		this.blocks = blocks;
		this.events = events;
	}

	record Candidate(PetView pet, Compatibility compatibility) {
	}

	// shortcut: scores every unseen pet in memory, rank in SQL once a species has tens of thousands
	List<Candidate> deck(Long ownerId, Long petId) {
		Pet mine = pets.findByIdAndOwnerId(petId, ownerId).orElseThrow(MatchService::petNotFound);
		return pets.findUnseenBy(petId, ownerId, mine.getBreed().getSpecies())
			.stream()
			.map(other -> new Candidate(PetView.of(other), Compatibility.between(mine, other)))
			.sorted(Comparator.comparingInt((Candidate c) -> c.compatibility().total()).reversed())
			.limit(DECK_SIZE)
			.toList();
	}

	/**
	 * Records a swipe and returns the match it completes, or null. Repeating a swipe changes nothing.
	 * <p>
	 * Both pets are locked first and reads see committed data, so when two owners like each other at
	 * the same moment the second one always finds the first one's like.
	 */
	@Transactional(isolation = Isolation.READ_COMMITTED)
	MatchView swipe(Long ownerId, Long petId, Long targetId, boolean liked) {
		Map<Long, Pet> pair = pets.lockAll(List.of(petId, targetId))
			.stream()
			.collect(Collectors.toMap(Pet::getId, Function.identity()));
		Pet mine = pair.get(petId);
		Pet target = pair.get(targetId);
		if (mine == null || !mine.isOwnedBy(ownerId) || target == null) {
			throw petNotFound();
		}
		if (target.isOwnedBy(ownerId) || target.getBreed().getSpecies() != mine.getBreed().getSpecies()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "These two pets can't be matched");
		}

		if (blocks.existsBetween(ownerId, target.getOwner().getId())) {
			throw petNotFound();
		}
		if (swipes.existsBySwiperIdAndTargetId(petId, targetId)) {
			return matches.findByPets(Math.min(petId, targetId), Math.max(petId, targetId))
				.map(match -> MatchView.of(match, ownerId))
				.orElse(null);
		}
		swipes.save(new Swipe(petId, targetId, liked));
		if (!liked || !swipes.existsBySwiperIdAndTargetIdAndLikedTrue(targetId, petId)) {
			return null;
		}
		Match match = matches.save(new Match(mine, target));
		Long theirOwnerId = target.getOwner().getId();
		events.publishEvent(new Delivery(theirOwnerId, "MATCH", MatchView.of(match, theirOwnerId)));
		// This owner sees the match in the reply, but their other tabs and devices don't.
		events.publishEvent(new Delivery(ownerId, "REFRESH", null));
		return MatchView.of(match, ownerId);
	}

	List<MatchView> matches(Long ownerId) {
		return matches.findAllForOwner(ownerId).stream().map(match -> MatchView.of(match, ownerId)).toList();
	}

	/** Hides the other owner of a match, with all their pets and chats, from this one and the other way round. */
	void block(Long ownerId, Long matchId) {
		Match match = matches.findForOwner(matchId, ownerId)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
		Pet theirs = match.getPetA().isOwnedBy(ownerId) ? match.getPetB() : match.getPetA();
		Long theirOwnerId = theirs.getOwner().getId();
		blocks.save(new Block(ownerId, theirOwnerId));
		events.publishEvent(new Delivery(ownerId, "REFRESH", null));
		events.publishEvent(new Delivery(theirOwnerId, "REFRESH", null));
	}

	private static ResponseStatusException petNotFound() {
		return new ResponseStatusException(HttpStatus.NOT_FOUND, "Pet not found");
	}

}
