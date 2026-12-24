package com.pawmatch.match;

import org.springframework.data.jpa.repository.JpaRepository;

interface SwipeRepository extends JpaRepository<Swipe, Long> {

	boolean existsBySwiperIdAndTargetId(Long swiperId, Long targetId);

	boolean existsBySwiperIdAndTargetIdAndLikedTrue(Long swiperId, Long targetId);

}
