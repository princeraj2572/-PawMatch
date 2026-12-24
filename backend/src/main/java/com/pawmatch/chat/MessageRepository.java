package com.pawmatch.chat;

import java.util.List;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface MessageRepository extends JpaRepository<Message, Long> {

	List<Message> findByMatchIdAndIdLessThanOrderByIdDesc(Long matchId, Long before, Limit limit);

	/** The newest message of each of the owner's matches. */
	@Query("""
			select m from Message m where m.id in (
				select max(latest.id) from Message latest, Match match
				where latest.matchId = match.id and (match.petA.owner.id = :ownerId or match.petB.owner.id = :ownerId)
				group by latest.matchId)
			""")
	List<Message> findLatestForOwner(Long ownerId);

}
