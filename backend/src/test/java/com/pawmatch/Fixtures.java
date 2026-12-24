package com.pawmatch;

import java.time.LocalDate;
import java.util.UUID;

import com.pawmatch.account.Owner;
import com.pawmatch.account.OwnerRepository;
import com.pawmatch.pet.Breed;
import com.pawmatch.pet.BreedRepository;
import com.pawmatch.pet.Pet;
import com.pawmatch.pet.PetRepository;
import com.pawmatch.pet.Temperament;

import org.springframework.boot.test.context.TestComponent;
import org.springframework.security.crypto.password.PasswordEncoder;

@TestComponent
public class Fixtures {

	public static final String PASSWORD = "correct horse";

	public static final Temperament CALM = new Temperament(2, 2, 3, 1);

	public static final Temperament LIVELY = new Temperament(5, 5, 4, 3);

	private final OwnerRepository owners;

	private final BreedRepository breeds;

	private final PetRepository pets;

	private final PasswordEncoder passwords;

	Fixtures(OwnerRepository owners, BreedRepository breeds, PetRepository pets, PasswordEncoder passwords) {
		this.owners = owners;
		this.breeds = breeds;
		this.pets = pets;
		this.passwords = passwords;
	}

	public Owner owner() {
		return owners.save(new Owner(UUID.randomUUID() + "@example.com", passwords.encode(PASSWORD), "Test", "Pune"));
	}

	public Long pet(Owner owner, String breedName, Temperament temperament) {
		Pet pet = new Pet(owner);
		pet.describe(breed(breedName), "Biscuit", LocalDate.of(2023, 4, 1), "", temperament);
		return pets.save(pet).getId();
	}

	public Breed breed(String name) {
		return breeds.findAll().stream().filter(b -> b.getName().equals(name)).findFirst().orElseThrow();
	}

}
