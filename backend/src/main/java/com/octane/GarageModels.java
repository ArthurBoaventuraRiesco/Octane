package com.octane;

import com.octane.SimulationModels.Tune;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.OffsetDateTime;

public final class GarageModels {
    private GarageModels() {}
    public record SaveRequest(@NotBlank @Size(max=80) String name,
                              @NotBlank String vehicleId, @NotNull @Valid Tune tune) {}
    public record Build(String id, String name, String vehicleId, Tune tune, OffsetDateTime createdAt) {}
}
