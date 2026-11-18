
package cl.milsabores.pasteleria_backend.config;

import cl.milsabores.pasteleria_backend.model.Producto;
import cl.milsabores.pasteleria_backend.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    @Bean
    CommandLineRunner cargarProductos(ProductoRepository productoRepository) {
        return args -> {

            // Evita insertar productos duplicados al reiniciar la aplicación.
            if (productoRepository.count() > 0) {
                System.out.println("Ya existen productos en la base de datos. No se cargarán nuevamente.");
                return;
            }

            List<Producto> productos = List.of(

                Producto.builder()
                    .nombre("Torta de chocolate")
                    .categoria("Tortas")
                    .precio(15990)
                    .descripcion("Torta de chocolate ideal para celebraciones, húmeda y esponjosa, cubierta con ganache de chocolate amargo.")
                    .imagen("/images/productos/torta-chocolate.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(15)
                    .build(),

                Producto.builder()
                    .nombre("Cheesecake")
                    .categoria("Pasteles")
                    .precio(4990)
                    .descripcion("Cheesecake cremoso al estilo neoyorquino sobre base crocante de galleta con coulis de frutos rojos seleccionados.")
                    .imagen("/images/productos/cheesecake.jpg")
                    .enOferta(true)
                    .precioOferta(3490)
                    .stock(10)
                    .build(),

                Producto.builder()
                    .nombre("Galletas artesanales")
                    .categoria("Galletas")
                    .precio(2990)
                    .descripcion("Galletas artesanales horneadas con mantequilla de campo, recién horneadas y crujientes por fuera.")
                    .imagen("/images/productos/galletas-artesanales.jpg")
                    .enOferta(true)
                    .precioOferta(1990)
                    .stock(12)
                    .build(),

                Producto.builder()
                    .nombre("Torta de zanahoria")
                    .categoria("Tortas")
                    .precio(14990)
                    .descripcion("Bizcocho de zanahoria y canela, cubierto con frosting de queso crema. Suave, aromática y perfectamente equilibrada.")
                    .imagen("/images/productos/torta-zanahoria.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(8)
                    .build(),

                Producto.builder()
                    .nombre("Torta tres leches")
                    .categoria("Tortas")
                    .precio(16990)
                    .descripcion("Bizcocho empapado en tres tipos de leche, coronado con crema chantilly y un toque de canela. Cremosa, húmeda e inolvidable.")
                    .imagen("/images/productos/torta-tres-leches.jpg")
                    .enOferta(true)
                    .precioOferta(12990)
                    .stock(6)
                    .build(),

                Producto.builder()
                    .nombre("Torta de frutilla")
                    .categoria("Tortas")
                    .precio(17990)
                    .descripcion("Capas de bizcocho de vainilla alternadas con crema pastelera y frutillas frescas de temporada. Fresca y colorida.")
                    .imagen("/images/productos/torta-frutilla.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(4)
                    .build(),

                Producto.builder()
                    .nombre("Torta de cumpleaños")
                    .categoria("Tortas")
                    .precio(19990)
                    .descripcion("Torta de vainilla multicolor con suave frosting de mantequilla, decorada para que cada celebración sea inolvidable.")
                    .imagen("/images/productos/torta-cumpleanos.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(3)
                    .build(),

                Producto.builder()
                    .nombre("Torta mil hojas")
                    .categoria("Tortas")
                    .precio(18990)
                    .descripcion("Capas crujientes de hojaldre casero bañadas en manjar artesanal chileno y rematadas con merengue tostado.")
                    .imagen("/images/productos/torta-mil-hojas.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(10)
                    .build(),

                Producto.builder()
                    .nombre("Pie de limón")
                    .categoria("Pasteles")
                    .precio(3990)
                    .descripcion("Masa sablée crocante rellena de crema de limón natural y cubierta con merengue italiano tostado.")
                    .imagen("/images/productos/pie-limon.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(7)
                    .build(),

                Producto.builder()
                    .nombre("Tiramisú")
                    .categoria("Pasteles")
                    .precio(4490)
                    .descripcion("Savoiardi empapados en café espresso y licor, cubiertos con crema suave de mascarpone y cacao en polvo.")
                    .imagen("/images/productos/tiramisu.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(9)
                    .build(),

                Producto.builder()
                    .nombre("Brownie de chocolate")
                    .categoria("Pasteles")
                    .precio(2990)
                    .descripcion("Brownie intenso con corteza crujiente e interior fundente. Hecho con chocolate semi-amargo de primera calidad.")
                    .imagen("/images/productos/brownie.jpg")
                    .enOferta(true)
                    .precioOferta(2190)
                    .stock(14)
                    .build(),

                Producto.builder()
                    .nombre("Tres leches individual")
                    .categoria("Pasteles")
                    .precio(2490)
                    .descripcion("Versión individual del clásico pastel de tres leches: húmedo, cremoso y con una cucharada de canela por encima.")
                    .imagen("/images/productos/tres-leches-individual.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(5)
                    .build(),

                Producto.builder()
                    .nombre("Galletas chips de chocolate")
                    .categoria("Galletas")
                    .precio(3490)
                    .descripcion("Galletas suaves por dentro y crocantes por fuera, repletas de chips de chocolate amargo con toque artesanal.")
                    .imagen("/images/productos/galletas-chocolate.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(11)
                    .build(),

                Producto.builder()
                    .nombre("Galletas de avena")
                    .categoria("Galletas")
                    .precio(2790)
                    .descripcion("Galletas saludables con avena integral, pasas rubias y canela. Crujientes, nutritivas y perfectas para la tarde.")
                    .imagen("/images/productos/galletas-avena.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(8)
                    .build(),

                Producto.builder()
                    .nombre("Cupcake de vainilla")
                    .categoria("Cupcakes")
                    .precio(1990)
                    .descripcion("Esponjoso cupcake de vainilla natural coronado con suave frosting de crema de mantequilla.")
                    .imagen("/images/productos/cupcake-vainilla.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(16)
                    .build(),

                Producto.builder()
                    .nombre("Cupcake de chocolate")
                    .categoria("Cupcakes")
                    .precio(1990)
                    .descripcion("Cupcake de chocolate amargo intenso con frosting de ganache artesanal para los amantes del buen cacao.")
                    .imagen("/images/productos/cupcake-chocolate.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(12)
                    .build(),

                Producto.builder()
                    .nombre("Muffin de arándanos")
                    .categoria("Cupcakes")
                    .precio(1790)
                    .descripcion("Muffin esponjoso horneado con arándanos frescos del sur de Chile y azúcar rubia en la corteza.")
                    .imagen("/images/productos/muffin-arandanos.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(2)
                    .build(),

                Producto.builder()
                    .nombre("Croissant de mantequilla")
                    .categoria("Panadería")
                    .precio(1490)
                    .descripcion("Croissant laminado con mantequilla pura de primera, hojaldrado, dorado y crujiente por fuera con técnica francesa.")
                    .imagen("/images/productos/croissant.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(20)
                    .build(),

                Producto.builder()
                    .nombre("Rollo de canela")
                    .categoria("Panadería")
                    .precio(2290)
                    .descripcion("Masa brioche enrollada con canela aromática, azúcar morena y glaseado suave de queso crema.")
                    .imagen("/images/productos/rollo-canela.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(0)
                    .build(),

                Producto.builder()
                    .nombre("Donut glaseado")
                    .categoria("Panadería")
                    .precio(1990)
                    .descripcion("Donut esponjoso glaseado con fina cobertura de azúcar y delicadas notas de vainilla.")
                    .imagen("/images/productos/donut-glaseado.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(4)
                    .build(),

                Producto.builder()
                    .nombre("Medialuna de mantequilla")
                    .categoria("Panadería")
                    .precio(990)
                    .descripcion("Medialuna tradicional: tierna, brillante y con suave almíbar dulce, ideal para el desayuno o la merienda.")
                    .imagen("/images/productos/medialuna.jpg")
                    .enOferta(true)
                    .precioOferta(790)
                    .stock(18)
                    .build(),

                Producto.builder()
                    .nombre("Berlín de manjar")
                    .categoria("Panadería")
                    .precio(1790)
                    .descripcion("Berlín frito esponjoso, generosamente relleno de manjar chileno y nevado con azúcar flor.")
                    .imagen("/images/productos/berlin-manjar.jpg")
                    .enOferta(true)
                    .precioOferta(1290)
                    .stock(15)
                    .build(),

                Producto.builder()
                    .nombre("Alfajores de maicena")
                    .categoria("Especiales")
                    .precio(1490)
                    .descripcion("Alfajores clásicos chilenos: dos tapas delicadas de maicena que se deshacen en la boca, manjar casero y coco rallado.")
                    .imagen("/images/productos/alfajores-maicena.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(10)
                    .build(),

                Producto.builder()
                    .nombre("Macarons surtidos")
                    .categoria("Especiales")
                    .precio(2990)
                    .descripcion("Macarons de almendra con rellenos artesanales de frambuesa, chocolate belga, pistacho y vainilla.")
                    .imagen("/images/productos/macarons.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(6)
                    .build(),

                Producto.builder()
                    .nombre("Trufas de chocolate")
                    .categoria("Especiales")
                    .precio(3490)
                    .descripcion("Trufas artesanales de chocolate belga, rellenas de ganache y rodadas en fino cacao amargo en polvo.")
                    .imagen("/images/productos/trufas-chocolate.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(8)
                    .build(),

                Producto.builder()
                    .nombre("Caja de dulces surtidos")
                    .categoria("Especiales")
                    .precio(12990)
                    .descripcion("Selección de nuestros mejores dulces: alfajores, trufas, macarons y galletas artesanales en elegante presentación.")
                    .imagen("/images/productos/caja-dulces.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(5)
                    .build(),

                Producto.builder()
                    .nombre("Brazo de reina")
                    .categoria("Especiales")
                    .precio(9990)
                    .descripcion("Pionono esponjoso relleno de generosas capas de manjar artesanal chileno. El postre clásico de las onces familiares.")
                    .imagen("/images/productos/brazo-de-reina.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(7)
                    .build(),

                Producto.builder()
                    .nombre("Empolvados chilenos")
                    .categoria("Especiales")
                    .precio(1890)
                    .descripcion("Tradicionales empolvados chilenos con masa suave y aireada, abundante manjar de leche y cubiertos en azúcar flor.")
                    .imagen("/images/productos/empolvados.jpg")
                    .enOferta(false)
                    .precioOferta(null)
                    .stock(9)
                    .build()
            );

            productoRepository.saveAll(productos);

            System.out.println("Se cargaron " + productos.size() + " productos iniciales correctamente.");
        };
    }
}
