package com.pawmatch.pet;

import java.io.IOException;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;

import com.pawmatch.account.CurrentOwner;
import com.pawmatch.account.OwnerRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
@Transactional
class PetController {

	private final PetRepository pets;

	private final BreedRepository breeds;

	private final PetPhotoRepository photos;

	private final OwnerRepository owners;

	PetController(PetRepository pets, BreedRepository breeds, PetPhotoRepository photos, OwnerRepository owners) {
		this.pets = pets;
		this.breeds = breeds;
		this.photos = photos;
		this.owners = owners;
	}

	record PetForm(@NotNull(message = "Choose a breed") Long breedId,
			@NotBlank(message = "Enter a name") @Size(max = 40, message = "Use 40 characters or fewer") String name,
			@NotNull(message = "Enter a birthday") @PastOrPresent(
					message = "Choose a date that isn't in the future") LocalDate birthDate,
			@NotNull @Size(max = 300, message = "Use 300 characters or fewer") String bio,
			@NotNull @Valid Temperament temperament) {
	}

	@GetMapping("/breeds")
	List<Breed> breeds() {
		return breeds.findAllByOrderByName();
	}

	@GetMapping("/pets")
	List<PetView> mine(@CurrentOwner Long ownerId) {
		return pets.findByOwnerIdOrderByCreatedAt(ownerId).stream().map(PetView::of).toList();
	}

	@PostMapping("/pets")
	@ResponseStatus(HttpStatus.CREATED)
	PetView add(@CurrentOwner Long ownerId, @Valid @RequestBody PetForm form) {
		return save(new Pet(owners.getReferenceById(ownerId)), form);
	}

	@PutMapping("/pets/{id}")
	PetView update(@CurrentOwner Long ownerId, @PathVariable Long id, @Valid @RequestBody PetForm form) {
		Pet pet = owned(id, ownerId);
		Breed breed = breed(form);
		if (breed.getSpecies() != pet.getBreed().getSpecies()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A pet can't change species. Add a new pet instead.");
		}
		return save(pet, form);
	}

	@DeleteMapping("/pets/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void remove(@CurrentOwner Long ownerId, @PathVariable Long id) {
		pets.delete(owned(id, ownerId));
	}

	@PostMapping("/pets/{id}/photo")
	PetView uploadPhoto(@CurrentOwner Long ownerId, @PathVariable Long id, @RequestParam MultipartFile photo)
			throws IOException {
		Pet pet = owned(id, ownerId);
		byte[] jpeg;
		try {
			jpeg = PhotoEncoder.toJpeg(photo.getBytes());
		}
		catch (IOException e) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "That file isn't a photo we can read. Try a JPEG or PNG.");
		}
		photos.save(new PetPhoto(id, jpeg));
		pet.setPhotoVersion(System.currentTimeMillis());
		return PetView.of(pet);
	}

	@DeleteMapping("/pets/{id}/photo")
	PetView removePhoto(@CurrentOwner Long ownerId, @PathVariable Long id) {
		Pet pet = owned(id, ownerId);
		photos.deleteById(id);
		pet.setPhotoVersion(null);
		return PetView.of(pet);
	}

	@GetMapping("/pets/{id}/photo")
	ResponseEntity<byte[]> photo(@PathVariable Long id) {
		return photos.findById(id)
			.map(photo -> ResponseEntity.ok()
				.contentType(MediaType.IMAGE_JPEG)
				.cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePrivate())
				.body(photo.getJpeg()))
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
	}

	private PetView save(Pet pet, PetForm form) {
		pet.describe(breed(form), form.name().strip(), form.birthDate(), form.bio().strip(), form.temperament());
		return PetView.of(pets.save(pet));
	}

	private Breed breed(PetForm form) {
		return breeds.findById(form.breedId())
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a breed from the list"));
	}

	/** Someone else's pet looks the same as one that doesn't exist. */
	private Pet owned(Long id, Long ownerId) {
		return pets.findByIdAndOwnerId(id, ownerId)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pet not found"));
	}

}
