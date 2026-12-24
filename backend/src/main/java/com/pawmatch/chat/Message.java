package com.pawmatch.chat;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "messages")
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY, getterVisibility = JsonAutoDetect.Visibility.NONE)
class Message {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Long matchId;

	private Long senderId;

	private String body;

	private Instant sentAt = Instant.now();

	protected Message() {
	}

	Message(Long matchId, Long senderId, String body) {
		this.matchId = matchId;
		this.senderId = senderId;
		this.body = body;
	}

}
