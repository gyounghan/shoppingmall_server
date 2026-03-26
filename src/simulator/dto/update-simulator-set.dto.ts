import { PartialType } from '@nestjs/swagger';
import { CreateSimulatorSetDto } from './create-simulator-set.dto';

export class UpdateSimulatorSetDto extends PartialType(CreateSimulatorSetDto) {}
