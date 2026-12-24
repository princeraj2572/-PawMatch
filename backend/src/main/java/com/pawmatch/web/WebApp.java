package com.pawmatch.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Opens the web app on any of its own addresses. Keep in step with the routes in App.jsx. */
@Controller
class WebApp {

	@GetMapping({ "/discover", "/matches/**", "/pets/**" })
	String page() {
		return "forward:/index.html";
	}

}
