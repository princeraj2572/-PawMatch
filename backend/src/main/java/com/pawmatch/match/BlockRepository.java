package com.pawmatch.match;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface BlockRepository extends JpaRepository<Block, Long> {

	@Query("""
			select count(x) > 0 from Block x
			where (x.blockerId = :one and x.blockedId = :other) or (x.blockerId = :other and x.blockedId = :one)
			""")
	boolean existsBetween(Long one, Long other);

}
