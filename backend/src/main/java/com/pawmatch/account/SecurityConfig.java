package com.pawmatch.account;

import java.util.Locale;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.CsrfConfigurer;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;

@Configuration
class SecurityConfig {

	@Bean
	SecurityFilterChain security(HttpSecurity http) throws Exception {
		return http
			.authorizeHttpRequests(auth -> auth
				.requestMatchers("/api/auth/register", "/api/auth/login").permitAll()
				.requestMatchers("/api/**", "/ws").authenticated()
				.anyRequest().permitAll())
			// shortcut: sessions live in memory, add spring-session-jdbc before running more than one instance
			.formLogin(form -> form
				.loginPage("/signin")
				.loginProcessingUrl("/api/auth/login")
				.usernameParameter("email")
				.successHandler((request, response, auth) -> response.setStatus(HttpStatus.NO_CONTENT.value()))
				.failureHandler((request, response, e) -> response.setStatus(HttpStatus.UNAUTHORIZED.value())))
			.logout(logout -> logout
				.logoutUrl("/api/auth/logout")
				.logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
			.exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
			.csrf(CsrfConfigurer::spa)
			.build();
	}

	/** Owners sign in by email, but the principal's name is their id, which never changes. */
	@Bean
	UserDetailsService ownersByEmail(OwnerRepository owners) {
		return email -> owners.findByEmail(email.strip().toLowerCase(Locale.ROOT))
			.map(owner -> User.withUsername(owner.getId().toString())
				.password(owner.getPasswordHash())
				.roles("OWNER")
				.build())
			.orElseThrow(() -> new UsernameNotFoundException("No account for this email"));
	}

	@Bean
	PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

}
