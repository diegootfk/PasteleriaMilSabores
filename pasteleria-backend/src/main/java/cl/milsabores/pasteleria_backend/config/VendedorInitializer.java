package cl.milsabores.pasteleria_backend.config;

import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class VendedorInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.vendedor.email}")
    private String vendedorEmail;

    @Value("${app.vendedor.password}")
    private String vendedorPassword;

    @Override
    public void run(String... args) {
        String emailNormalizado = vendedorEmail.trim().toLowerCase();

        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            System.out.println("El vendedor ya existe.");
            return;
        }

        Usuario vendedor = Usuario.builder()
            .nombre("Vendedor")
            .email(emailNormalizado)
            .password(passwordEncoder.encode(vendedorPassword))
            .rol("VENDEDOR")
            .build();

        usuarioRepository.save(vendedor);

        System.out.println("Vendedor creado correctamente.");
    }
}
