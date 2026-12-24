package com.pawmatch.realtime;

import com.fasterxml.jackson.annotation.JsonIgnore;

/** Publish inside a transaction to push something to every open tab of one owner once it commits. */
public record Delivery(@JsonIgnore Long ownerId, String type, Object payload) {
}
