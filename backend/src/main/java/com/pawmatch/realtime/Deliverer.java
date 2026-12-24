package com.pawmatch.realtime;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
class Deliverer {

	private final SimpMessagingTemplate messaging;

	Deliverer(SimpMessagingTemplate messaging) {
		this.messaging = messaging;
	}

	@TransactionalEventListener
	void deliver(Delivery delivery) {
		messaging.convertAndSendToUser(delivery.ownerId().toString(), "/queue/events", delivery);
	}

}
