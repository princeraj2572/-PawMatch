package com.pawmatch.pet;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BreedRepository extends JpaRepository<Breed, Long> {

	List<Breed> findAllByOrderByName();

}
