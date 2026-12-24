package com.pawmatch.match;

import java.time.Instant;

import com.pawmatch.pet.Pet;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "matches")
public class Match {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "pet_a_id")
	private Pet petA;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "pet_b_id")
	private Pet petB;

	private Instant createdAt = Instant.now();

	protected Match() {
	}

	Match(Pet one, Pet other) {
		boolean inOrder = one.getId() < other.getId();
		this.petA = inOrder ? one : other;
		this.petB = inOrder ? other : one;
	}

	public Long getId() {
		return id;
	}

	public Pet getPetA() {
		return petA;
	}

	public Pet getPetB() {
		return petB;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

}
