package com.spooksandclay.backend.material;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MaterialService {

    private final MaterialRepository materialRepository;

    public MaterialService(MaterialRepository materialRepository) {
        this.materialRepository = materialRepository;
    }

    public List<MaterialDto> getAll() {
        return materialRepository.findAllByOrderByIdAsc().stream()
                .map(MaterialService::toDto)
                .toList();

    }

    @Transactional
    public MaterialDto create(CreateMaterialRequest request) {
        String name = normalise(request.name());
        Material material = materialRepository.findByNameIgnoreCase(name).orElseGet(() -> materialRepository.save(new Material(name)));
        return toDto(material);
    }

    @Transactional
    public void delete(Long id) {
        materialRepository.deleteById(id);
    }

    static String normalise(String name) {
        return name.trim().replaceAll("\\s+", " ");
    }

    private static MaterialDto toDto(Material material) {
        return new MaterialDto(material.getId(), material.getName());
    }
 }
