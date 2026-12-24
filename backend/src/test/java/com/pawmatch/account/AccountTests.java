package com.pawmatch.account;

import com.pawmatch.IntegrationTest;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@IntegrationTest
class AccountTests {

	@Autowired
	MockMvc mvc;

	@Test
	void registersThenSignsInAndOut() throws Exception {
		register("Asha@Example.com", "correct horse").andExpect(status().isCreated());

		MockHttpSession session = (MockHttpSession) mvc
			.perform(post("/api/auth/login").with(csrf()).param("email", "asha@example.com").param("password", "correct horse"))
			.andExpect(status().isNoContent())
			.andReturn()
			.getRequest()
			.getSession(false);

		mvc.perform(get("/api/auth/me").session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.email").value("asha@example.com"))
			.andExpect(jsonPath("$.passwordHash").doesNotExist());

		mvc.perform(post("/api/auth/logout").with(csrf()).session(session)).andExpect(status().isNoContent());
	}

	@Test
	void rejectsWrongPasswordAndStrangers() throws Exception {
		register("ben@example.com", "correct horse").andExpect(status().isCreated());

		mvc.perform(post("/api/auth/login").with(csrf()).param("email", "ben@example.com").param("password", "wrong"))
			.andExpect(status().isUnauthorized());
		mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
	}

	@Test
	void rejectsTakenEmailBadInputAndMissingCsrfToken() throws Exception {
		register("cara@example.com", "correct horse").andExpect(status().isCreated());
		register("CARA@example.com", "correct horse").andExpect(status().isConflict());

		register("not-an-email", "short").andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.fields.email").exists())
			.andExpect(jsonPath("$.fields.password").exists());
		register("dev@example.com", "é".repeat(40)).andExpect(status().isBadRequest());

		mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("{}"))
			.andExpect(status().isForbidden());
	}

	private ResultActions register(String email, String password) throws Exception {
		return mvc.perform(post("/api/auth/register").with(csrf()).contentType(MediaType.APPLICATION_JSON).content("""
				{"email": "%s", "password": "%s", "name": "Test", "city": "Pune"}""".formatted(email, password)));
	}

}
