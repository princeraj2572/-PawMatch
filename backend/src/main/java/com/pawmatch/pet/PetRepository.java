package com.pawmatch.pet;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetRepository extends JpaRepository<Pet, Long> {

	@EntityGraph(attributePaths = { "breed", "owner" })
	List<Pet> findByOwnerIdOrderByCreatedAt(Long ownerId);

	@EntityGraph(attributePaths = { "breed", "owner" })
	Optional<Pet> findByIdAndOwnerId(Long id, Long ownerId);

}
