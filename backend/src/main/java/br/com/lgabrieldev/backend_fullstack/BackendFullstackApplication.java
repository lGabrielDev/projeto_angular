package br.com.lgabrieldev.backend_fullstack;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class BackendFullstackApplication {


	public static void main(String[] args) {
		SpringApplication.run(BackendFullstackApplication.class, args);
	}

}
