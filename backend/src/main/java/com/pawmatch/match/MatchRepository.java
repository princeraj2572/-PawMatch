package com.pawmatch.match;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface MatchRepository extends JpaRepository<Match, Long> {

	String WITH_PETS = """
			select m from Match m
			join fetch m.petA a join fetch a.breed join fetch a.owner
			join fetch m.petB b join fetch b.breed join fetch b.owner
			""";

	/** Expects the two pets of a match as a and b. */
	String NOT_BLOCKED = """
			 and not exists (select 1 from Block x
				where (x.blockerId = a.owner.id and x.blockedId = b.owner.id)
				or (x.blockerId = b.owner.id and x.blockedId = a.owner.id))
			""";

	@Query(WITH_PETS + "where (a.owner.id = :ownerId or b.owner.id = :ownerId)" + NOT_BLOCKED)
	List<Match> findAllForOwner(Long ownerId);

	@Query(WITH_PETS + "where m.id = :id and (a.owner.id = :ownerId or b.owner.id = :ownerId)" + NOT_BLOCKED)
	Optional<Match> findForOwner(Long id, Long ownerId);

	@Query(WITH_PETS + "where a.id = :lowerPetId and b.id = :higherPetId")
	Optional<Match> findByPets(Long lowerPetId, Long higherPetId);

}
