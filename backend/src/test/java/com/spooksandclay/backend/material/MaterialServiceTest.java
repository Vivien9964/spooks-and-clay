package com.spooksandclay.backend.material;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MaterialServiceTest {

    @Mock
    MaterialRepository materialRepository;

    @InjectMocks
    MaterialService materialService;

    @Test
    void normaliseTrimsAndCollapsesSpaces() {
        assertThat(MaterialService.normalise("  polymer   clay ")).isEqualTo("polymer clay");
    }

    @Test
    void createReturnsExistingMaterialInsteadOfSavingADuplicate() {
        when(materialRepository.findByNameIgnoreCase("Wood"))
                .thenReturn(Optional.of(new Material("wood")));

        MaterialDto result = materialService.create(new CreateMaterialRequest("  Wood "));

        assertThat(result.name()).isEqualTo("wood");
        verify(materialRepository, never()).save(any());
    }
}
