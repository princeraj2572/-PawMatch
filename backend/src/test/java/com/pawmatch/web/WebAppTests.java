package com.pawmatch.web;

import com.pawmatch.IntegrationTest;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@IntegrationTest
class WebAppTests {

	@Autowired
	MockMvc mvc;

	@Test
	void opensTheAppOnItsOwnAddressesOnly() throws Exception {
		mvc.perform(get("/matches/12")).andExpect(forwardedUrl("/index.html"));
		mvc.perform(get("/api/matches")).andExpect(status().isUnauthorized());
		mvc.perform(get("/nothing-here")).andExpect(status().isNotFound());
	}

}
