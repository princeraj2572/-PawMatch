package com.pawmatch.match;

import java.time.Instant;

import com.pawmatch.pet.Pet;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.DynamicUpdate;

@Entity
@Table(name = "matches")
// Both owners can mark messages as read at once, and neither may overwrite the other's column.
@DynamicUpdate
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

	@Column(name = "read_by_a")
	private long readByA;

	@Column(name = "read_by_b")
	private long readByB;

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

	/** The newest message this owner has read, or 0. */
	long readUpTo(Long ownerId) {
		return petA.isOwnedBy(ownerId) ? readByA : readByB;
	}

	public void markRead(Long ownerId, long messageId) {
		if (petA.isOwnedBy(ownerId)) {
			readByA = Math.max(readByA, messageId);
		}
		else {
			readByB = Math.max(readByB, messageId);
		}
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

}
