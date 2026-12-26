package com.powerme.powermebackend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PowermeBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(PowermeBackendApplication.class, args);
	}

}
