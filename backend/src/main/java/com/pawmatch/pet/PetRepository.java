package com.pawmatch.pet;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface PetRepository extends JpaRepository<Pet, Long> {

	@EntityGraph(attributePaths = { "breed", "owner" })
	List<Pet> findByOwnerIdOrderByCreatedAt(Long ownerId);

	@EntityGraph(attributePaths = { "breed", "owner" })
	Optional<Pet> findByIdAndOwnerId(Long id, Long ownerId);

	@Query("""
			select p from Pet p join fetch p.breed b join fetch p.owner o
			where b.species = :species and o.id <> :ownerId
			and not exists (select 1 from Swipe s where s.swiperId = :petId and s.targetId = p.id)
			and not exists (select 1 from Block x
				where (x.blockerId = :ownerId and x.blockedId = o.id) or (x.blockerId = o.id and x.blockedId = :ownerId))
			""")
	List<Pet> findUnseenBy(Long petId, Long ownerId, Species species);

	/** Locks in id order, so two transactions locking the same pets can't deadlock. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select p from Pet p where p.id in :ids order by p.id")
	List<Pet> lockAll(Collection<Long> ids);

}
