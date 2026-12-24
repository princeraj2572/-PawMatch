package com.pawmatch.pet;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

import javax.imageio.ImageIO;

import com.pawmatch.Fixtures;
import com.pawmatch.IntegrationTest;
import com.pawmatch.account.Owner;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@IntegrationTest
class PetTests {

	@Autowired
	MockMvc mvc;

	@Autowired
	Fixtures fixtures;

	@Test
	void addsListsUpdatesAndRemoves() throws Exception {
		RequestPostProcessor me = as(fixtures.owner());
		mvc.perform(post("/api/pets").with(me).with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(form("Beagle", "Mochi", "2024-02-10", 4)))
			.andExpect(status().isCreated());

		String list = mvc.perform(get("/api/pets").with(me))
			.andExpect(jsonPath("$.length()").value(1))
			.andExpect(jsonPath("$[0].name").value("Mochi"))
			.andExpect(jsonPath("$[0].breed.name").value("Beagle"))
			.andExpect(jsonPath("$[0].birthDate").value("2024-02-10"))
			.andExpect(jsonPath("$[0].temperament.energy").value(4))
			.andReturn().getResponse().getContentAsString();
		String id = list.replaceAll("^\\[\\{\"id\":(\\d+).*", "$1");

		mvc.perform(put("/api/pets/" + id).with(me).with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(form("Pug", "Mochi", "2024-02-10", 1)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.breed.name").value("Pug"));
		mvc.perform(put("/api/pets/" + id).with(me).with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(form("Siamese", "Mochi", "2024-02-10", 1)))
			.andExpect(status().isBadRequest());

		mvc.perform(delete("/api/pets/" + id).with(me).with(csrf())).andExpect(status().isNoContent());
		mvc.perform(get("/api/pets").with(me)).andExpect(jsonPath("$.length()").value(0));
	}

	@Test
	void explainsWhatIsWrongWithAForm() throws Exception {
		mvc.perform(post("/api/pets").with(as(fixtures.owner())).with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(form("Beagle", " ", "2999-01-01", 9)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.fields.name").exists())
			.andExpect(jsonPath("$.fields.birthDate").exists())
			.andExpect(jsonPath("$.fields['temperament.energy']").exists());
	}

	@Test
	void hidesPetsFromOtherOwners() throws Exception {
		Long petId = fixtures.pet(fixtures.owner(), "Beagle", Fixtures.CALM);
		RequestPostProcessor stranger = as(fixtures.owner());

		mvc.perform(put("/api/pets/" + petId).with(stranger).with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(form("Beagle", "Stolen", "2024-02-10", 1)))
			.andExpect(status().isNotFound());
		mvc.perform(delete("/api/pets/" + petId).with(stranger).with(csrf())).andExpect(status().isNotFound());
		mvc.perform(multipart("/api/pets/" + petId + "/photo").file(png(10, 10)).with(stranger).with(csrf()))
			.andExpect(status().isNotFound());
	}

	@Test
	void storesPhotosAsScaledJpegs() throws Exception {
		Owner owner = fixtures.owner();
		Long petId = fixtures.pet(owner, "Beagle", Fixtures.CALM);
		String photo = "/api/pets/" + petId + "/photo";

		mvc.perform(get(photo).with(as(owner))).andExpect(status().isNotFound());
		// Twice, because replacing a photo takes a different path from adding the first one.
		for (int i = 0; i < 2; i++) {
			mvc.perform(multipart(photo).file(png(2000, 1000)).with(as(owner)).with(csrf()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.photoUrl").exists());
		}

		byte[] stored = mvc.perform(get(photo).with(as(owner)))
			.andExpect(content().contentType(MediaType.IMAGE_JPEG))
			.andReturn().getResponse().getContentAsByteArray();
		BufferedImage image = ImageIO.read(new ByteArrayInputStream(stored));
		assertThat(image.getWidth()).isEqualTo(1000);
		assertThat(image.getHeight()).isEqualTo(500);

		mvc.perform(get(photo)).andExpect(status().isUnauthorized());
		mvc.perform(delete(photo).with(as(owner)).with(csrf())).andExpect(jsonPath("$.photoUrl").doesNotExist());
	}

	@Test
	void rejectsFilesThatAreNotPhotos() throws Exception {
		Owner owner = fixtures.owner();
		Long petId = fixtures.pet(owner, "Beagle", Fixtures.CALM);
		MockMultipartFile script = new MockMultipartFile("photo", "dog.png", "image/png", "<script>".getBytes());
		mvc.perform(multipart("/api/pets/" + petId + "/photo").file(script).with(as(owner)).with(csrf()))
			.andExpect(status().isBadRequest());
	}

	private String form(String breed, String name, String birthDate, int energy) {
		return """
				{"breedId": %d, "name": "%s", "birthDate": "%s", "bio": "Loves socks",
				 "temperament": {"energy": %d, "playfulness": 3, "sociability": 3, "assertiveness": 2}}"""
			.formatted(fixtures.breed(breed).getId(), name, birthDate, energy);
	}

	private static MockMultipartFile png(int width, int height) throws Exception {
		ByteArrayOutputStream out = new ByteArrayOutputStream();
		ImageIO.write(new BufferedImage(width, height, BufferedImage.TYPE_INT_ARGB), "png", out);
		return new MockMultipartFile("photo", "dog.png", "image/png", out.toByteArray());
	}

	private static RequestPostProcessor as(Owner owner) {
		return user(owner.getId().toString());
	}

}
