package com.pawmatch.match;

import com.pawmatch.pet.Breed;
import com.pawmatch.pet.Pet;
import com.pawmatch.pet.Temperament;

/** How well two pets should get along. Every score runs from 0 to 100 and is the same both ways round. */
public record Compatibility(int total, int temperament, int breed, String breedNote) {

	public static Compatibility between(Pet a, Pet b) {
		return of(a.getBreed(), a.getTemperament(), b.getBreed(), b.getTemperament());
	}

	static Compatibility of(Breed breedA, Temperament a, Breed breedB, Temperament b) {
		int temperament = Math.round((alike(a.energy(), b.energy()) + alike(a.playfulness(), b.playfulness())
				+ alike(a.sociability(), b.sociability()) + peaceful(a.assertiveness(), b.assertiveness())) / 4f);

		boolean sameBreed = breedA.getId().equals(breedB.getId());
		boolean sameGroup = breedA.getBreedGroup().equals(breedB.getBreedGroup());
		int sizeGap = Math.abs(breedA.getSize() - breedB.getSize());
		int breed = sameBreed ? 100 : 100 - 15 * sizeGap - (sameGroup ? 0 : 15);

		return new Compatibility(Math.round(0.6f * temperament + 0.4f * breed), temperament, breed,
				note(sameBreed, sameGroup, sizeGap, breedA.getBreedGroup()));
	}

	private static int alike(int a, int b) {
		return 100 - 25 * Math.abs(a - b);
	}

	/** Two bossy pets clash, while a bossy one and an easygoing one do fine. */
	private static int peaceful(int a, int b) {
		return 100 - 25 * Math.max(0, a + b - 6);
	}

	private static String note(boolean sameBreed, boolean sameGroup, int sizeGap, String group) {
		if (sameBreed) {
			return "Same breed";
		}
		String size = switch (sizeGap) {
			case 0 -> "the same size";
			case 1 -> "close in size";
			default -> "quite different in size";
		};
		return (sameGroup ? "Both from the " + group.toLowerCase() + " group" : "Different breed groups") + ", " + size;
	}

}
