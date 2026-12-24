package com.pawmatch.account;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface OwnerRepository extends JpaRepository<Owner, Long> {

	Optional<Owner> findByEmail(String email);

}
