package com.octane;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.octane.GarageModels.SaveRequest;
import com.octane.SimulationModels.Tune;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class GarageControllerTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    private static final String API = "/api/v1/garage";

    @Test void roundTrip() throws Exception {
        var tune = new Tune(0.5,3,2,70,true,false,true);
        var body = json.writeValueAsString(new SaveRequest("Track build","golf",tune));
        var created = mvc.perform(post(API).contentType("application/json").content(body))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.name").value("Track build"))
            .andExpect(jsonPath("$.tune.boost").value(0.5)).andReturn();
        var id = json.readTree(created.getResponse().getContentAsString()).get("id").asText();
        mvc.perform(get(API)).andExpect(status().isOk()).andExpect(jsonPath("$[?(@.id == '"+id+"')]").exists());
        mvc.perform(get(API+"/"+id)).andExpect(status().isOk())
            .andExpect(jsonPath("$.tune.intercooler").value(true)).andExpect(jsonPath("$.vehicleId").value("golf"));
        mvc.perform(delete(API+"/"+id)).andExpect(status().isNoContent());
        mvc.perform(get(API+"/"+id)).andExpect(status().isNotFound());
        mvc.perform(delete(API+"/"+id)).andExpect(status().isNotFound());
    }

    @Test void rejectsBlankName() throws Exception {
        mvc.perform(post(API).contentType("application/json").content(json.writeValueAsString(new SaveRequest(" ","golf",Tune.stock()))))
            .andExpect(status().isBadRequest());
    }

    @Test void rejectsUnknownVehicle() throws Exception {
        mvc.perform(post(API).contentType("application/json").content(json.writeValueAsString(new SaveRequest("Unknown","missing",Tune.stock()))))
            .andExpect(status().isNotFound());
    }

    @Test void rejectsInvalidTune() throws Exception {
        mvc.perform(post(API).contentType("application/json").content(json.writeValueAsString(new SaveRequest("Invalid","golf",new Tune(2.0,0,0,50,false,false,false)))))
            .andExpect(status().isBadRequest());
    }
}
