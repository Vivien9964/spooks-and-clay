package com.spooksandclay.backend.material;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.*;

public interface MaterialRepository extends JpaRepository<Material, Long> {

    List<Material> findAllByOrderByIdAsc();
    Optional<Material> findByNameIgnoreCase(String name);

}
