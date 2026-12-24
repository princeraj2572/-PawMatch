package com.pawmatch.match;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One owner has blocked another. It hides each of them from the other. */
@Entity
@Table(name = "blocks")
class Block {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Long blockerId;

	private Long blockedId;

	private Instant createdAt = Instant.now();

	protected Block() {
	}

	Block(Long blockerId, Long blockedId) {
		this.blockerId = blockerId;
		this.blockedId = blockedId;
	}

}
