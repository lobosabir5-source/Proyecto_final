package com.Golds_Gym.Gimnasio.domain.repository;

import com.Golds_Gym.Gimnasio.domain.model.PedidoBar;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoBarRepository extends JpaRepository<PedidoBar, Integer> {
    Page<PedidoBar> findByUsuarioId(Long usuarioId, Pageable pageable);
}