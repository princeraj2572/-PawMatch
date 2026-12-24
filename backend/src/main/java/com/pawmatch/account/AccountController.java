package com.pawmatch.account;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
class AccountController {

	private final OwnerRepository owners;

	private final PasswordEncoder passwords;

	AccountController(OwnerRepository owners, PasswordEncoder passwords) {
		this.owners = owners;
		this.passwords = passwords;
	}

	record Registration(
			@NotBlank(message = "Enter your email") @Email(message = "Enter a valid email address") @Size(max = 254,
					message = "Enter a shorter email address") String email,
			@NotBlank(message = "Choose a password") @Size(min = 8,
					message = "Use at least 8 characters") String password,
			@NotBlank(message = "Enter your name") @Size(max = 60, message = "Use 60 characters or fewer") String name,
			@NotBlank(message = "Enter your city") @Size(max = 80, message = "Use 80 characters or fewer") String city) {
	}

	record Account(Long id, String email, String name, String city) {
	}

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	Account register(@Valid @RequestBody Registration form) {
		// bcrypt reads at most 72 bytes, so a longer password would be rejected by the encoder.
		if (form.password().getBytes(StandardCharsets.UTF_8).length > 72) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use a shorter password");
		}
		Owner owner = new Owner(form.email().strip().toLowerCase(Locale.ROOT), passwords.encode(form.password()),
				form.name().strip(), form.city().strip());
		try {
			return view(owners.saveAndFlush(owner));
		}
		catch (DataIntegrityViolationException e) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "That email already has an account. Sign in instead.");
		}
	}

	@GetMapping("/me")
	Account me(@CurrentOwner Long ownerId) {
		return owners.findById(ownerId)
			.map(AccountController::view)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
	}

	private static Account view(Owner owner) {
		return new Account(owner.getId(), owner.getEmail(), owner.getName(), owner.getCity());
	}

}
