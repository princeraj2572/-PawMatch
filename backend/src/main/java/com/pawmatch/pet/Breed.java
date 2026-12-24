package com.pawmatch.pet;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

/** Reference data, loaded by the V2 migration and never changed by the application. */
@Entity
@Immutable
@Table(name = "breeds")
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY, getterVisibility = JsonAutoDetect.Visibility.NONE)
public class Breed {

	@Id
	private Long id;

	@Enumerated(EnumType.STRING)
	private Species species;

	private String name;

	private String breedGroup;

	private int size;

	private String ears;

	private String coat;

	private String accent;

	private String marking;

	protected Breed() {
	}

	public Breed(Long id, Species species, String name, String breedGroup, int size) {
		this.id = id;
		this.species = species;
		this.name = name;
		this.breedGroup = breedGroup;
		this.size = size;
	}

	public Long getId() {
		return id;
	}

	public Species getSpecies() {
		return species;
	}

	public String getName() {
		return name;
	}

	public String getBreedGroup() {
		return breedGroup;
	}

	public int getSize() {
		return size;
	}

}
