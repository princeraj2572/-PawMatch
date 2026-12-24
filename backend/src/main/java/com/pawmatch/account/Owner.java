package com.pawmatch.account;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "owners")
public class Owner {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String email;

	private String passwordHash;

	private String name;

	private String city;

	private Instant createdAt = Instant.now();

	protected Owner() {
	}

	public Owner(String email, String passwordHash, String name, String city) {
		this.email = email;
		this.passwordHash = passwordHash;
		this.name = name;
		this.city = city;
	}

	public Long getId() {
		return id;
	}

	public String getEmail() {
		return email;
	}

	public String getPasswordHash() {
		return passwordHash;
	}

	public String getName() {
		return name;
	}

	public String getCity() {
		return city;
	}

}
