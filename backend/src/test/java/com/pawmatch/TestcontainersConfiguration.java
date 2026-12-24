package com.pawmatch;

import java.util.Map;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.mysql.MySQLContainer;

@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {

	// Static, so every test context uses the same database server.
	private static final MySQLContainer MYSQL = new MySQLContainer("mysql:8.4")
		.withTmpFs(Map.of("/var/lib/mysql", "rw"));

	@Bean
	@ServiceConnection
	MySQLContainer mysqlContainer() {
		return MYSQL;
	}

}
