package com.pawmatch.pet;

import java.time.Instant;
import java.time.LocalDate;

import com.pawmatch.account.Owner;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "pets")
public class Pet {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	private Owner owner;

	@ManyToOne(fetch = FetchType.LAZY)
	private Breed breed;

	private String name;

	private LocalDate birthDate;

	private String bio;

	@Embedded
	private Temperament temperament;

	/** Changes with every upload so browsers can cache a photo for good. Null when there is none. */
	private Long photoVersion;

	private Instant createdAt = Instant.now();

	protected Pet() {
	}

	public Pet(Owner owner) {
		this.owner = owner;
	}

	public void describe(Breed breed, String name, LocalDate birthDate, String bio, Temperament temperament) {
		this.breed = breed;
		this.name = name;
		this.birthDate = birthDate;
		this.bio = bio;
		this.temperament = temperament;
	}

	public boolean isOwnedBy(Long ownerId) {
		return owner.getId().equals(ownerId);
	}

	public Long getId() {
		return id;
	}

	public Owner getOwner() {
		return owner;
	}

	public Breed getBreed() {
		return breed;
	}

	public String getName() {
		return name;
	}

	public LocalDate getBirthDate() {
		return birthDate;
	}

	public String getBio() {
		return bio;
	}

	public Temperament getTemperament() {
		return temperament;
	}

	public Long getPhotoVersion() {
		return photoVersion;
	}

	void setPhotoVersion(Long photoVersion) {
		this.photoVersion = photoVersion;
	}

}
