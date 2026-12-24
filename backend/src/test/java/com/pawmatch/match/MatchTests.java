package com.pawmatch.match;

import java.util.List;
import java.util.Objects;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Stream;

import com.pawmatch.Fixtures;
import com.pawmatch.IntegrationTest;
import com.pawmatch.account.Owner;
import com.pawmatch.pet.Breed;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.server.ResponseStatusException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

@IntegrationTest
class MatchTests {

	@Autowired
	MatchService service;

	@Autowired
	Fixtures fixtures;

	@Test
	void deckHoldsUnseenPetsOfTheSameSpeciesBestFirst() {
		Owner me = fixtures.owner();
		Long mine = fixtures.pet(me, "Sphynx", Fixtures.LIVELY);
		Long myOther = fixtures.pet(me, "Sphynx", Fixtures.LIVELY);
		Owner them = fixtures.owner();
		Long poorFit = fixtures.pet(them, "Maine Coon", Fixtures.CALM);
		Long goodFit = fixtures.pet(them, "Sphynx", Fixtures.LIVELY);
		Long dog = fixtures.pet(them, "Beagle", Fixtures.LIVELY);
		Long seen = fixtures.pet(them, "Sphynx", Fixtures.LIVELY);
		service.swipe(me.getId(), mine, seen, false);

		List<Long> deck = service.deck(me.getId(), mine).stream().map(c -> c.pet().id()).toList();

		assertThat(deck).containsSubsequence(goodFit, poorFit).doesNotContain(mine, myOther, dog, seen);
	}

	@Test
	void matchesOnlyWhenBothLike() {
		Owner me = fixtures.owner();
		Owner them = fixtures.owner();
		Long mine = fixtures.pet(me, "Beagle", Fixtures.CALM);
		Long theirs = fixtures.pet(them, "Pug", Fixtures.CALM);
		Long passed = fixtures.pet(them, "Pug", Fixtures.CALM);

		assertThat(service.swipe(me.getId(), mine, passed, true)).isNull();
		assertThat(service.swipe(them.getId(), passed, mine, false)).isNull();

		assertThat(service.swipe(me.getId(), mine, theirs, true)).isNull();
		MatchView match = service.swipe(them.getId(), theirs, mine, true);
		assertThat(match.myPet().id()).isEqualTo(theirs);
		assertThat(match.theirPet().id()).isEqualTo(mine);
		assertThat(match.theirPet().breed()).isExactlyInstanceOf(Breed.class);

		// Repeating the like returns the same match instead of making another.
		assertThat(service.swipe(them.getId(), theirs, mine, true).id()).isEqualTo(match.id());
		assertThat(service.matches(me.getId())).extracting(MatchView::id).containsExactly(match.id());
	}

	@RepeatedTest(10)
	void simultaneousLikesMakeExactlyOneMatch() {
		Owner me = fixtures.owner();
		Owner them = fixtures.owner();
		Long mine = fixtures.pet(me, "Beagle", Fixtures.CALM);
		Long theirs = fixtures.pet(them, "Pug", Fixtures.CALM);

		var one = CompletableFuture.supplyAsync(() -> service.swipe(me.getId(), mine, theirs, true));
		var other = CompletableFuture.supplyAsync(() -> service.swipe(them.getId(), theirs, mine, true));

		assertThat(Stream.of(one.join(), other.join()).filter(Objects::nonNull)).hasSize(1);
		assertThat(service.matches(me.getId())).hasSize(1);
	}

	@Test
	void refusesSwipesThatMakeNoSense() {
		Owner me = fixtures.owner();
		Owner them = fixtures.owner();
		Long mine = fixtures.pet(me, "Beagle", Fixtures.CALM);
		Long myOther = fixtures.pet(me, "Pug", Fixtures.CALM);
		Long theirs = fixtures.pet(them, "Pug", Fixtures.CALM);
		Long cat = fixtures.pet(them, "Siamese", Fixtures.CALM);

		assertRefused(me, theirs, mine);
		assertRefused(me, mine, myOther);
		assertRefused(me, mine, mine);
		assertRefused(me, mine, cat);
		assertRefused(me, mine, Long.MAX_VALUE);
		assertThatExceptionOfType(ResponseStatusException.class).isThrownBy(() -> service.deck(me.getId(), theirs));
	}

	@Test
	void blockingHidesTwoOwnersFromEachOther() {
		Owner me = fixtures.owner();
		Owner them = fixtures.owner();
		Owner friend = fixtures.owner();
		Long mine = fixtures.pet(me, "Beagle", Fixtures.CALM);
		Long myOther = fixtures.pet(me, "Pug", Fixtures.CALM);
		Long theirs = fixtures.pet(them, "Pug", Fixtures.CALM);
		Long theirOther = fixtures.pet(them, "Beagle", Fixtures.CALM);
		Long friends = fixtures.pet(friend, "Pug", Fixtures.CALM);
		Long blocked = match(me, mine, them, theirs);
		Long kept = match(me, mine, friend, friends);

		assertThatExceptionOfType(ResponseStatusException.class).isThrownBy(() -> service.block(friend.getId(), blocked));
		service.block(me.getId(), blocked);

		assertThat(service.matches(me.getId())).extracting(MatchView::id).containsExactly(kept);
		assertThat(service.matches(them.getId())).isEmpty();
		assertThat(service.deck(me.getId(), mine)).extracting(c -> c.pet().id()).doesNotContain(theirOther);
		assertThat(service.deck(them.getId(), theirOther)).extracting(c -> c.pet().id()).doesNotContain(mine, myOther);
		assertRefused(me, mine, theirOther);
		assertRefused(them, theirOther, mine);
	}

	private Long match(Owner one, Long onesPet, Owner other, Long othersPet) {
		service.swipe(one.getId(), onesPet, othersPet, true);
		return service.swipe(other.getId(), othersPet, onesPet, true).id();
	}

	private void assertRefused(Owner owner, Long petId, Long targetId) {
		assertThatExceptionOfType(ResponseStatusException.class)
			.isThrownBy(() -> service.swipe(owner.getId(), petId, targetId, true));
	}

}
