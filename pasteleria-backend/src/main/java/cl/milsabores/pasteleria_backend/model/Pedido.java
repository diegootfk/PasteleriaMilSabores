package cl.milsabores.pasteleria_backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pedidos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(length = 40)
    private String id;

    @Column(nullable = false)
    private LocalDateTime fecha;

    // Datos de contacto y entrega del cliente
    @Valid
    @NotNull(message = "Los datos del cliente son obligatorios")
    @Embedded
    private ClientePedido cliente;

    // Cuenta que realizó el pedido
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @NotEmpty(message = "El pedido debe contener al menos un producto")
    @OneToMany(
        mappedBy = "pedido",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<@Valid PedidoItem> items = new ArrayList<>();

    @Column(nullable = false)
    private Integer total;

    @Column(nullable = false)
    private Integer cantidadTotal;

    @Column(nullable = false)
    private String estado;

    /**
     * Helper bidireccional para asociar ítems al pedido de manera consistente con JPA.
     */
    public void agregarItem(PedidoItem item) {
        if (this.items == null) {
            this.items = new ArrayList<>();
        }
        this.items.add(item);
        item.setPedido(this);
    }
}
