package com.pawmatch.match;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "swipes")
class Swipe {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Long swiperId;

	private Long targetId;

	private boolean liked;

	private Instant createdAt = Instant.now();

	protected Swipe() {
	}

	Swipe(Long swiperId, Long targetId, boolean liked) {
		this.swiperId = swiperId;
		this.targetId = targetId;
		this.liked = liked;
	}

}
