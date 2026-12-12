package com.Golds_Gym.Gimnasio.Infrastructure.web.controller;

import com.Golds_Gym.Gimnasio.application.dto.PedidoBarRespuesta;
import com.Golds_Gym.Gimnasio.application.dto.ProductoBarRespuesta;
import com.Golds_Gym.Gimnasio.application.service.PedidoBarService;
import com.Golds_Gym.Gimnasio.application.service.ProductoBarService;
import com.Golds_Gym.Gimnasio.domain.model.Usuario;
import com.Golds_Gym.Gimnasio.domain.repository.MetodoPagoBarRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cliente/bar")
public class ClienteBarController {

    private final ProductoBarService productos;
    private final PedidoBarService pedidos;
    private final MetodoPagoBarRepository metodos;

    public ClienteBarController(ProductoBarService productos, PedidoBarService pedidos,
                                MetodoPagoBarRepository metodos) {
        this.productos = productos;
        this.pedidos = pedidos;
        this.metodos = metodos;
    }

    @GetMapping("/productos")
    public Page<ProductoBarRespuesta> productos(
            @RequestParam(name = "page", defaultValue = "0") int pagina,
            @RequestParam(required = false) String nombre) {
        return productos.listar(pagina, nombre, null, (byte) 1); // solo activos
    }

    @GetMapping("/metodos-pago")
    public Page<MetodoPagoBarController.MetodoPagoRespuesta> metodosPago() {
        return metodos.findAll(PageRequest.of(0, 50, Sort.by("id").ascending()))
                .map(m -> new MetodoPagoBarController.MetodoPagoRespuesta(m.getId(), m.getNombre()));
    }

    @GetMapping("/pedidos")
    public Page<PedidoBarRespuesta> misPedidos(
            Authentication authentication,
            @RequestParam(name = "page", defaultValue = "0") int pagina) {
        Usuario usuario = (Usuario) authentication.getPrincipal();
        return pedidos.listarDeUsuario(usuario.getId(), pagina);
    }
}