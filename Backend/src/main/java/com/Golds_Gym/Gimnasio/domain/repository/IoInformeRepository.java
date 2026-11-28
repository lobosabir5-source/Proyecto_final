package com.Golds_Gym.Gimnasio.domain.repository;

import com.Golds_Gym.Gimnasio.domain.model.IoInforme;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface IoInformeRepository extends JpaRepository<IoInforme, Long> {
    Optional<IoInforme> findFirstByOrderByGeneradoEnDesc();
}