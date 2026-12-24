package com.pawmatch.chat;

import java.util.List;

import com.pawmatch.match.MatchRepository;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface MessageRepository extends JpaRepository<Message, Long> {

	List<Message> findByMatchIdAndIdLessThanOrderByIdDesc(Long matchId, Long before, Limit limit);

	/** The newest message of each of the owner's matches. */
	@Query("""
			select m from Message m where m.id in (
				select max(latest.id) from Match match join match.petA a join match.petB b
				join Message latest on latest.matchId = match.id
				where (a.owner.id = :ownerId or b.owner.id = :ownerId)
			""" + MatchRepository.NOT_BLOCKED + "group by latest.matchId)")
	List<Message> findLatestForOwner(Long ownerId);

}
