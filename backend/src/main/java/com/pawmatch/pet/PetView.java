package com.pawmatch.pet;

import java.time.LocalDate;

import org.hibernate.Hibernate;

public record PetView(Long id, String name, Breed breed, LocalDate birthDate, String bio, Temperament temperament,
		String photoUrl, String ownerName, String city) {

	public static PetView of(Pet pet) {
		String photoUrl = pet.getPhotoVersion() == null ? null
				: "/api/pets/%d/photo?v=%d".formatted(pet.getId(), pet.getPhotoVersion());
		// Breed is written to JSON by its fields, which are all empty on a lazy proxy.
		Breed breed = Hibernate.unproxy(pet.getBreed(), Breed.class);
		return new PetView(pet.getId(), pet.getName(), breed, pet.getBirthDate(), pet.getBio(),
				pet.getTemperament(), photoUrl, pet.getOwner().getName(), pet.getOwner().getCity());
	}

}
