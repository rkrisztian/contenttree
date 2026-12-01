package contenttree;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;

@SpringBootApplication
public final class ContenttreeApplication {

	private ContenttreeApplication() {
		// This is the main class.
	}

	// PMD does not support the new Java 25 feature yet: https://github.com/pmd/pmd/issues/6117
	@SuppressWarnings({"PMD.CommentDefaultAccessModifier"})
	static void main(String[] args) {
		// Default pool size per the HikariCP formula: pool_size = (core_count * 2) + effective_spindle_count,
		// tuned for backend + DB + frontend co-hosted on one machine: the app gets half the cores,
		// so core_count + 1. Override as needed with `SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE`.
		final int hikariPoolSize = Math.max(1, Runtime.getRuntime().availableProcessors() / 2) * 2 + 1;
		// Classic sizing rule: threads = cores × utilization × (1 + wait/compute), by Goetz, "Java
		// Concurrency in Practice". Web requests are mostly blocked (on DB etc.), so anchor on the
		// pool size that gates concurrency, with a floor for CPU-bound work. The factor 20 was
		// calibrated to a developer machine. Override as needed with `SERVER_TOMCAT_THREADS_MAX`.
		final int tomcatMaxThreads = Math.max(hikariPoolSize * 20, Runtime.getRuntime().availableProcessors() * 2);

		new SpringApplicationBuilder(ContenttreeApplication.class)
				.properties(
						"spring.datasource.hikari.maximum-pool-size=" + hikariPoolSize,
						"server.tomcat.max-threads" + tomcatMaxThreads
				)
				.run(args);
	}

}
