package com.pawmatch.match;

import com.pawmatch.pet.Breed;
import com.pawmatch.pet.Species;
import com.pawmatch.pet.Temperament;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class CompatibilityTests {

	private static final Breed COLLIE = new Breed(1L, Species.DOG, "Border Collie", "Herding", 3);

	private static final Breed CORGI = new Breed(2L, Species.DOG, "Corgi", "Herding", 2);

	private static final Breed PUG = new Breed(3L, Species.DOG, "Pug", "Toy", 1);

	private static final Breed GREAT_DANE = new Breed(4L, Species.DOG, "Great Dane", "Working", 5);

	private static final Temperament EASYGOING = new Temperament(3, 3, 3, 3);

	@Test
	void identicalPetsScoreFullMarks() {
		assertThat(Compatibility.of(COLLIE, EASYGOING, COLLIE, EASYGOING))
			.isEqualTo(new Compatibility(100, 100, 100, "Same breed"));
	}

	@Test
	void breedScoreFallsWithSizeGapAndGroup() {
		assertThat(Compatibility.of(COLLIE, EASYGOING, CORGI, EASYGOING))
			.isEqualTo(new Compatibility(94, 100, 85, "Both from the herding group, close in size"));
		assertThat(Compatibility.of(PUG, EASYGOING, GREAT_DANE, EASYGOING))
			.isEqualTo(new Compatibility(70, 100, 25, "Different breed groups, quite different in size"));
	}

	@Test
	void temperamentScoreFallsAsTraitsDrift() {
		Temperament sleepy = new Temperament(1, 3, 3, 3);
		Temperament wired = new Temperament(5, 3, 3, 3);
		assertThat(Compatibility.of(COLLIE, sleepy, COLLIE, wired).temperament()).isEqualTo(75);
	}

	@Test
	void onlyTwoBossyPetsClash() {
		Temperament bossy = new Temperament(3, 3, 3, 5);
		Temperament meek = new Temperament(3, 3, 3, 1);
		assertThat(Compatibility.of(COLLIE, bossy, COLLIE, bossy).temperament()).isEqualTo(75);
		assertThat(Compatibility.of(COLLIE, bossy, COLLIE, meek).temperament()).isEqualTo(100);
	}

	@Test
	void worstCaseStaysInRangeAndIsSymmetric() {
		Temperament a = new Temperament(1, 1, 1, 5);
		Temperament b = new Temperament(5, 5, 5, 5);
		Compatibility score = Compatibility.of(PUG, a, GREAT_DANE, b);
		assertThat(score.total()).isBetween(0, 100);
		assertThat(score).isEqualTo(Compatibility.of(GREAT_DANE, b, PUG, a));
	}

}
