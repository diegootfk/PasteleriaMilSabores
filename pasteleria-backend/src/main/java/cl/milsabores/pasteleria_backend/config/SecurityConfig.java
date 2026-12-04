package cl.milsabores.pasteleria_backend.config;

import cl.milsabores.pasteleria_backend.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost,http://127.0.0.1}")
    private String allowedOrigins;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, authException) ->
                    escribirErrorJson(
                        response,
                        request,
                        HttpStatus.UNAUTHORIZED,
                        "No autenticado. Debes iniciar sesión con un token válido."
                    )
                )
                .accessDeniedHandler((request, response, accessDeniedException) ->
                    escribirErrorJson(
                        response,
                        request,
                        HttpStatus.FORBIDDEN,
                        "No tienes permisos suficientes para realizar esta acción."
                    )
                )
            )

            .authorizeHttpRequests(auth -> auth

                // Permitir solicitudes CORS
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Registro e inicio de sesión públicos
                .requestMatchers("/api/auth/**").permitAll()

                // Gestión de usuarios exclusiva del administrador
                .requestMatchers("/api/usuarios", "/api/usuarios/**").hasRole("ADMIN")

                // Consulta pública de productos
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/productos",
                    "/api/productos/**"
                ).permitAll()

                // Gestión de productos exclusiva del administrador
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/productos",
                    "/api/productos/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/productos",
                    "/api/productos/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PATCH,
                    "/api/productos",
                    "/api/productos/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/productos",
                    "/api/productos/**"
                ).hasRole("ADMIN")

                // Consultar pedidos propios: clientes y administradores
                // IMPORTANTE: esta regla debe ir antes de /api/pedidos/**
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/pedidos/mis-pedidos",
                    "/api/pedidos/mis-pedidos/**"
                ).hasAnyRole("CLIENTE", "ADMIN")

                // Crear pedidos: clientes y administradores
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/pedidos",
                    "/api/pedidos/**"
                ).hasAnyRole("CLIENTE", "ADMIN")

                // Consultar todos los pedidos y sus detalles: administrador y vendedor
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/pedidos",
                    "/api/pedidos/**"
                ).hasAnyRole("ADMIN", "VENDEDOR")

                // Modificar pedidos: administrador
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/pedidos",
                    "/api/pedidos/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PATCH,
                    "/api/pedidos",
                    "/api/pedidos/**"
                ).hasRole("ADMIN")

                // Eliminar pedidos: administrador
                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/pedidos",
                    "/api/pedidos/**"
                ).hasRole("ADMIN")

                // Cualquier otra ruta requiere autenticación
                .anyRequest().authenticated()
            )

            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    private void escribirErrorJson(
            HttpServletResponse response,
            HttpServletRequest request,
            HttpStatus status,
            String message
    ) throws IOException {
        response.setStatus(status.value());
        response.setContentType("application/json;charset=UTF-8");
        String path = request.getRequestURI() != null ? request.getRequestURI().replace("\"", "\\\"") : "";
        String msg = message != null ? message.replace("\"", "\\\"") : "";
        String json = String.format(
            "{\"timestamp\":\"%s\",\"status\":%d,\"error\":\"%s\",\"message\":\"%s\",\"path\":\"%s\"}",
            LocalDateTime.now(),
            status.value(),
            status.getReasonPhrase(),
            msg,
            path
        );
        response.getWriter().write(json);
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        List<String> origins = Arrays.stream(allowedOrigins.split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .toList();

        if (origins.contains("*")) {
            configuration.setAllowedOriginPatterns(List.of("*"));
        } else {
            configuration.setAllowedOrigins(origins);
        }

        configuration.setAllowedMethods(
            List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
            List.of("Authorization", "Content-Type", "Accept", "X-Requested-With", "Origin")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
