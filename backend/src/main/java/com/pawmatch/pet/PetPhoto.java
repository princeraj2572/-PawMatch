package com.pawmatch.pet;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "pet_photos")
class PetPhoto {

	@Id
	private Long petId;

	// shortcut: photos live in MySQL, move them to object storage when backups or traffic grow large
	@Column(columnDefinition = "mediumblob")
	private byte[] jpeg;

	protected PetPhoto() {
	}

	PetPhoto(Long petId, byte[] jpeg) {
		this.petId = petId;
		this.jpeg = jpeg;
	}

	byte[] getJpeg() {
		return jpeg;
	}

}
