package com.pawmatch.match;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.pawmatch.account.Owner;
import com.pawmatch.account.OwnerRepository;
import com.pawmatch.pet.Breed;
import com.pawmatch.pet.BreedRepository;
import com.pawmatch.pet.Pet;
import com.pawmatch.pet.PetRepository;
import com.pawmatch.pet.Temperament;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Fills an empty database with owners and pets to try the app with. Every account shares a published
 * password, so never turn the demo profile on in production.
 */
@Component
@Profile("demo")
class DemoData implements ApplicationRunner {

	private static final String PASSWORD = "pawmatch-demo";

	private record Entry(String owner, String city, String pet, String breed, int ageInMonths, Temperament temperament,
			boolean likesDemoPets, String bio) {
	}

	private static final List<Entry> ENTRIES = List.of(
			pet("Meera", "Pune", "Biscuit", "Beagle", 38, 4, 5, 4, 2, false, "Will follow his nose anywhere, including into your lunch bag."),
			pet("Meera", "Pune", "Saffron", "Domestic Shorthair", 26, 3, 4, 3, 2, false, "Collects hair ties. Has never given one back."),
			pet("Arjun", "Pune", "Laddoo", "Pembroke Welsh Corgi", 30, 4, 4, 5, 3, true, "Herds the neighbours' kids at every birthday party."),
			pet("Zoya", "Mumbai", "Pepper", "Border Collie", 44, 5, 5, 4, 3, true, "Knows forty toys by name and expects you to keep up."),
			pet("Kabir", "Bengaluru", "Moose", "Great Dane", 52, 2, 2, 4, 1, false, "Thinks he fits on laps. He does not."),
			pet("Ananya", "Pune", "Chikoo", "Indian Pariah Dog", 35, 4, 4, 4, 2, true, "Street smart, first at the park gate every morning."),
			pet("Dev", "Mumbai", "Waffles", "Cocker Spaniel", 21, 4, 5, 5, 1, false, "Swims in anything deeper than a puddle."),
			pet("Farah", "Delhi", "Tank", "Pug", 67, 1, 2, 4, 2, false, "Snores through thunderstorms. Loves slow walks and long lunches."),
			pet("Rohan", "Jaipur", "Rani", "Rottweiler", 49, 3, 2, 2, 5, false, "Calm and very sure of herself. Best with easygoing friends."),
			pet("Tara", "Pune", "Ziggy", "Jack Russell Terrier", 28, 5, 5, 3, 4, true, "Can clear a park bench from standing. Has tried bigger."),
			pet("Vikram", "Bengaluru", "Snow", "Siberian Husky", 33, 5, 4, 4, 3, false, "Sings along to pressure cookers."),
			pet("Nisha", "Chennai", "Dot", "Dalmatian", 24, 5, 4, 4, 2, false, "Beach runner looking for someone to race."),
			pet("Kabir", "Bengaluru", "Miso", "Siamese", 41, 4, 4, 4, 4, true, "Has opinions and will share them at 5 a.m."),
			pet("Farah", "Delhi", "Pudding", "British Shorthair", 59, 1, 2, 2, 2, false, "Professional windowsill sitter."),
			pet("Tara", "Pune", "Tiger", "Bengal", 19, 5, 5, 3, 3, true, "Opens cupboards. Closes none."),
			pet("Dev", "Mumbai", "Olive", "Domestic Longhair", 30, 3, 3, 4, 1, false, "Greets every guest, then sits on their coat."));

	private final OwnerRepository owners;

	private final PetRepository pets;

	private final BreedRepository breeds;

	private final SwipeRepository swipes;

	private final PasswordEncoder passwords;

	DemoData(OwnerRepository owners, PetRepository pets, BreedRepository breeds, SwipeRepository swipes,
			PasswordEncoder passwords) {
		this.owners = owners;
		this.pets = pets;
		this.breeds = breeds;
		this.swipes = swipes;
		this.passwords = passwords;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		if (owners.count() > 0) {
			return;
		}
		Map<String, Breed> breedsByName = breeds.findAll().stream()
			.collect(Collectors.toMap(Breed::getName, Function.identity()));
		String passwordHash = passwords.encode(PASSWORD);
		Map<String, Owner> ownersByName = new LinkedHashMap<>();
		Map<String, Pet> petsByName = new LinkedHashMap<>();

		for (Entry e : ENTRIES) {
			Owner owner = ownersByName.computeIfAbsent(e.owner(), name -> owners
				.save(new Owner(name.toLowerCase() + "@pawmatch.example", passwordHash, name, e.city())));
			Pet pet = new Pet(owner);
			pet.describe(breedsByName.get(e.breed()), e.pet(), LocalDate.now().minusMonths(e.ageInMonths()), e.bio(),
					e.temperament());
			petsByName.put(e.pet(), pets.save(pet));
		}

		// Meera's pets already have admirers, so her first likes turn into matches.
		for (Entry e : ENTRIES) {
			if (e.likesDemoPets()) {
				Pet admirer = petsByName.get(e.pet());
				Pet admired = petsByName.values().stream()
					.filter(p -> p.getBreed().getSpecies() == admirer.getBreed().getSpecies())
					.findFirst()
					.orElseThrow();
				swipes.save(new Swipe(admirer.getId(), admired.getId(), true));
			}
		}
	}

	private static Entry pet(String owner, String city, String pet, String breed, int ageInMonths, int energy,
			int playfulness, int sociability, int assertiveness, boolean likesDemoPets, String bio) {
		return new Entry(owner, city, pet, breed, ageInMonths,
				new Temperament(energy, playfulness, sociability, assertiveness), likesDemoPets, bio);
	}

}
