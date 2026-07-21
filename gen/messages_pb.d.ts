// package: christiangeorgelucas.sql_tools
// file: messages.proto

import * as jspb from "google-protobuf";

export class SqlParseError extends jspb.Message {
  getMessage(): string;
  setMessage(value: string): void;

  getLine(): number;
  setLine(value: number): void;

  getColumn(): number;
  setColumn(value: number): void;

  getOffset(): number;
  setOffset(value: number): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): SqlParseError.AsObject;
  static toObject(includeInstance: boolean, msg: SqlParseError): SqlParseError.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: SqlParseError, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): SqlParseError;
  static deserializeBinaryFromReader(message: SqlParseError, reader: jspb.BinaryReader): SqlParseError;
}

export namespace SqlParseError {
  export type AsObject = {
    message: string,
    line: number,
    column: number,
    offset: number,
  }
}

export class SqlStatementInput extends jspb.Message {
  getSql(): string;
  setSql(value: string): void;

  getDialect(): string;
  setDialect(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): SqlStatementInput.AsObject;
  static toObject(includeInstance: boolean, msg: SqlStatementInput): SqlStatementInput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: SqlStatementInput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): SqlStatementInput;
  static deserializeBinaryFromReader(message: SqlStatementInput, reader: jspb.BinaryReader): SqlStatementInput;
}

export namespace SqlStatementInput {
  export type AsObject = {
    sql: string,
    dialect: string,
  }
}

export class FormatSqlInput extends jspb.Message {
  getSql(): string;
  setSql(value: string): void;

  getDialect(): string;
  setDialect(value: string): void;

  getIndentSize(): number;
  setIndentSize(value: number): void;

  getUseTabs(): boolean;
  setUseTabs(value: boolean): void;

  getKeywordCase(): string;
  setKeywordCase(value: string): void;

  getLinesBetweenQueries(): number;
  setLinesBetweenQueries(value: number): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): FormatSqlInput.AsObject;
  static toObject(includeInstance: boolean, msg: FormatSqlInput): FormatSqlInput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: FormatSqlInput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): FormatSqlInput;
  static deserializeBinaryFromReader(message: FormatSqlInput, reader: jspb.BinaryReader): FormatSqlInput;
}

export namespace FormatSqlInput {
  export type AsObject = {
    sql: string,
    dialect: string,
    indentSize: number,
    useTabs: boolean,
    keywordCase: string,
    linesBetweenQueries: number,
  }
}

export class FormatSqlOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  getFormattedSql(): string;
  setFormattedSql(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): FormatSqlOutput.AsObject;
  static toObject(includeInstance: boolean, msg: FormatSqlOutput): FormatSqlOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: FormatSqlOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): FormatSqlOutput;
  static deserializeBinaryFromReader(message: FormatSqlOutput, reader: jspb.BinaryReader): FormatSqlOutput;
}

export namespace FormatSqlOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    formattedSql: string,
  }
}

export class MinifySqlOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  getMinifiedSql(): string;
  setMinifiedSql(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): MinifySqlOutput.AsObject;
  static toObject(includeInstance: boolean, msg: MinifySqlOutput): MinifySqlOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: MinifySqlOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): MinifySqlOutput;
  static deserializeBinaryFromReader(message: MinifySqlOutput, reader: jspb.BinaryReader): MinifySqlOutput;
}

export namespace MinifySqlOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    minifiedSql: string,
  }
}

export class IdentifyStatementTypeOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  getStatementType(): string;
  setStatementType(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): IdentifyStatementTypeOutput.AsObject;
  static toObject(includeInstance: boolean, msg: IdentifyStatementTypeOutput): IdentifyStatementTypeOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: IdentifyStatementTypeOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): IdentifyStatementTypeOutput;
  static deserializeBinaryFromReader(message: IdentifyStatementTypeOutput, reader: jspb.BinaryReader): IdentifyStatementTypeOutput;
}

export namespace IdentifyStatementTypeOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    statementType: string,
  }
}

export class ParseToAstOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  getAstJson(): string;
  setAstJson(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ParseToAstOutput.AsObject;
  static toObject(includeInstance: boolean, msg: ParseToAstOutput): ParseToAstOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ParseToAstOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ParseToAstOutput;
  static deserializeBinaryFromReader(message: ParseToAstOutput, reader: jspb.BinaryReader): ParseToAstOutput;
}

export namespace ParseToAstOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    astJson: string,
  }
}

export class TableRef extends jspb.Message {
  getOperation(): string;
  setOperation(value: string): void;

  getDatabase(): string;
  setDatabase(value: string): void;

  getTable(): string;
  setTable(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): TableRef.AsObject;
  static toObject(includeInstance: boolean, msg: TableRef): TableRef.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: TableRef, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): TableRef;
  static deserializeBinaryFromReader(message: TableRef, reader: jspb.BinaryReader): TableRef;
}

export namespace TableRef {
  export type AsObject = {
    operation: string,
    database: string,
    table: string,
  }
}

export class ExtractTablesOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  clearTablesList(): void;
  getTablesList(): Array<TableRef>;
  setTablesList(value: Array<TableRef>): void;
  addTables(value?: TableRef, index?: number): TableRef;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractTablesOutput.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractTablesOutput): ExtractTablesOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractTablesOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractTablesOutput;
  static deserializeBinaryFromReader(message: ExtractTablesOutput, reader: jspb.BinaryReader): ExtractTablesOutput;
}

export namespace ExtractTablesOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    tablesList: Array<TableRef.AsObject>,
  }
}

export class ColumnRef extends jspb.Message {
  getOperation(): string;
  setOperation(value: string): void;

  getTable(): string;
  setTable(value: string): void;

  getColumn(): string;
  setColumn(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ColumnRef.AsObject;
  static toObject(includeInstance: boolean, msg: ColumnRef): ColumnRef.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ColumnRef, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ColumnRef;
  static deserializeBinaryFromReader(message: ColumnRef, reader: jspb.BinaryReader): ColumnRef;
}

export namespace ColumnRef {
  export type AsObject = {
    operation: string,
    table: string,
    column: string,
  }
}

export class ExtractColumnsOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  clearColumnsList(): void;
  getColumnsList(): Array<ColumnRef>;
  setColumnsList(value: Array<ColumnRef>): void;
  addColumns(value?: ColumnRef, index?: number): ColumnRef;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractColumnsOutput.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractColumnsOutput): ExtractColumnsOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractColumnsOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractColumnsOutput;
  static deserializeBinaryFromReader(message: ExtractColumnsOutput, reader: jspb.BinaryReader): ExtractColumnsOutput;
}

export namespace ExtractColumnsOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    columnsList: Array<ColumnRef.AsObject>,
  }
}

export class Predicate extends jspb.Message {
  getKind(): string;
  setKind(value: string): void;

  getOperator(): string;
  setOperator(value: string): void;

  getLeft(): string;
  setLeft(value: string): void;

  getRight(): string;
  setRight(value: string): void;

  clearChildrenList(): void;
  getChildrenList(): Array<Predicate>;
  setChildrenList(value: Array<Predicate>): void;
  addChildren(value?: Predicate, index?: number): Predicate;

  getRaw(): string;
  setRaw(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): Predicate.AsObject;
  static toObject(includeInstance: boolean, msg: Predicate): Predicate.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: Predicate, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): Predicate;
  static deserializeBinaryFromReader(message: Predicate, reader: jspb.BinaryReader): Predicate;
}

export namespace Predicate {
  export type AsObject = {
    kind: string,
    operator: string,
    left: string,
    right: string,
    childrenList: Array<Predicate.AsObject>,
    raw: string,
  }
}

export class ExtractWhereConditionsOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  getHasWhere(): boolean;
  setHasWhere(value: boolean): void;

  hasWhere(): boolean;
  clearWhere(): void;
  getWhere(): Predicate | undefined;
  setWhere(value?: Predicate): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractWhereConditionsOutput.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractWhereConditionsOutput): ExtractWhereConditionsOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractWhereConditionsOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractWhereConditionsOutput;
  static deserializeBinaryFromReader(message: ExtractWhereConditionsOutput, reader: jspb.BinaryReader): ExtractWhereConditionsOutput;
}

export namespace ExtractWhereConditionsOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    hasWhere: boolean,
    where?: Predicate.AsObject,
  }
}

export class JoinInfo extends jspb.Message {
  getJoinType(): string;
  setJoinType(value: string): void;

  getTable(): string;
  setTable(value: string): void;

  getAlias(): string;
  setAlias(value: string): void;

  getOnCondition(): string;
  setOnCondition(value: string): void;

  clearUsingColumnsList(): void;
  getUsingColumnsList(): Array<string>;
  setUsingColumnsList(value: Array<string>): void;
  addUsingColumns(value: string, index?: number): string;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): JoinInfo.AsObject;
  static toObject(includeInstance: boolean, msg: JoinInfo): JoinInfo.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: JoinInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): JoinInfo;
  static deserializeBinaryFromReader(message: JoinInfo, reader: jspb.BinaryReader): JoinInfo;
}

export namespace JoinInfo {
  export type AsObject = {
    joinType: string,
    table: string,
    alias: string,
    onCondition: string,
    usingColumnsList: Array<string>,
  }
}

export class ListJoinsOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  clearJoinsList(): void;
  getJoinsList(): Array<JoinInfo>;
  setJoinsList(value: Array<JoinInfo>): void;
  addJoins(value?: JoinInfo, index?: number): JoinInfo;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ListJoinsOutput.AsObject;
  static toObject(includeInstance: boolean, msg: ListJoinsOutput): ListJoinsOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ListJoinsOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ListJoinsOutput;
  static deserializeBinaryFromReader(message: ListJoinsOutput, reader: jspb.BinaryReader): ListJoinsOutput;
}

export namespace ListJoinsOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    joinsList: Array<JoinInfo.AsObject>,
  }
}

export class ProjectionColumn extends jspb.Message {
  getExpression(): string;
  setExpression(value: string): void;

  getAlias(): string;
  setAlias(value: string): void;

  getIsStar(): boolean;
  setIsStar(value: boolean): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ProjectionColumn.AsObject;
  static toObject(includeInstance: boolean, msg: ProjectionColumn): ProjectionColumn.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ProjectionColumn, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ProjectionColumn;
  static deserializeBinaryFromReader(message: ProjectionColumn, reader: jspb.BinaryReader): ProjectionColumn;
}

export namespace ProjectionColumn {
  export type AsObject = {
    expression: string,
    alias: string,
    isStar: boolean,
  }
}

export class ExtractSelectProjectionOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  clearColumnsList(): void;
  getColumnsList(): Array<ProjectionColumn>;
  setColumnsList(value: Array<ProjectionColumn>): void;
  addColumns(value?: ProjectionColumn, index?: number): ProjectionColumn;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractSelectProjectionOutput.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractSelectProjectionOutput): ExtractSelectProjectionOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractSelectProjectionOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractSelectProjectionOutput;
  static deserializeBinaryFromReader(message: ExtractSelectProjectionOutput, reader: jspb.BinaryReader): ExtractSelectProjectionOutput;
}

export namespace ExtractSelectProjectionOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    columnsList: Array<ProjectionColumn.AsObject>,
  }
}

export class DetectDialectInput extends jspb.Message {
  getSql(): string;
  setSql(value: string): void;

  clearCandidateDialectsList(): void;
  getCandidateDialectsList(): Array<string>;
  setCandidateDialectsList(value: Array<string>): void;
  addCandidateDialects(value: string, index?: number): string;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): DetectDialectInput.AsObject;
  static toObject(includeInstance: boolean, msg: DetectDialectInput): DetectDialectInput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: DetectDialectInput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): DetectDialectInput;
  static deserializeBinaryFromReader(message: DetectDialectInput, reader: jspb.BinaryReader): DetectDialectInput;
}

export namespace DetectDialectInput {
  export type AsObject = {
    sql: string,
    candidateDialectsList: Array<string>,
  }
}

export class DialectAttempt extends jspb.Message {
  getDialect(): string;
  setDialect(value: string): void;

  getValid(): boolean;
  setValid(value: boolean): void;

  getErrorMessage(): string;
  setErrorMessage(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): DialectAttempt.AsObject;
  static toObject(includeInstance: boolean, msg: DialectAttempt): DialectAttempt.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: DialectAttempt, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): DialectAttempt;
  static deserializeBinaryFromReader(message: DialectAttempt, reader: jspb.BinaryReader): DialectAttempt;
}

export namespace DialectAttempt {
  export type AsObject = {
    dialect: string,
    valid: boolean,
    errorMessage: string,
  }
}

export class DetectDialectOutput extends jspb.Message {
  clearMatchingDialectsList(): void;
  getMatchingDialectsList(): Array<string>;
  setMatchingDialectsList(value: Array<string>): void;
  addMatchingDialects(value: string, index?: number): string;

  clearAttemptsList(): void;
  getAttemptsList(): Array<DialectAttempt>;
  setAttemptsList(value: Array<DialectAttempt>): void;
  addAttempts(value?: DialectAttempt, index?: number): DialectAttempt;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): DetectDialectOutput.AsObject;
  static toObject(includeInstance: boolean, msg: DetectDialectOutput): DetectDialectOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: DetectDialectOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): DetectDialectOutput;
  static deserializeBinaryFromReader(message: DetectDialectOutput, reader: jspb.BinaryReader): DetectDialectOutput;
}

export namespace DetectDialectOutput {
  export type AsObject = {
    matchingDialectsList: Array<string>,
    attemptsList: Array<DialectAttempt.AsObject>,
  }
}

export class ValidateSyntaxOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ValidateSyntaxOutput.AsObject;
  static toObject(includeInstance: boolean, msg: ValidateSyntaxOutput): ValidateSyntaxOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ValidateSyntaxOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ValidateSyntaxOutput;
  static deserializeBinaryFromReader(message: ValidateSyntaxOutput, reader: jspb.BinaryReader): ValidateSyntaxOutput;
}

export namespace ValidateSyntaxOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
  }
}

export class SplitStatementsOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  clearStatementsList(): void;
  getStatementsList(): Array<string>;
  setStatementsList(value: Array<string>): void;
  addStatements(value: string, index?: number): string;

  getCount(): number;
  setCount(value: number): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): SplitStatementsOutput.AsObject;
  static toObject(includeInstance: boolean, msg: SplitStatementsOutput): SplitStatementsOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: SplitStatementsOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): SplitStatementsOutput;
  static deserializeBinaryFromReader(message: SplitStatementsOutput, reader: jspb.BinaryReader): SplitStatementsOutput;
}

export namespace SplitStatementsOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    statementsList: Array<string>,
    count: number,
  }
}

export class CteInfo extends jspb.Message {
  getName(): string;
  setName(value: string): void;

  clearColumnsList(): void;
  getColumnsList(): Array<string>;
  setColumnsList(value: Array<string>): void;
  addColumns(value: string, index?: number): string;

  getBodySql(): string;
  setBodySql(value: string): void;

  clearReferencedTablesList(): void;
  getReferencedTablesList(): Array<string>;
  setReferencedTablesList(value: Array<string>): void;
  addReferencedTables(value: string, index?: number): string;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): CteInfo.AsObject;
  static toObject(includeInstance: boolean, msg: CteInfo): CteInfo.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: CteInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): CteInfo;
  static deserializeBinaryFromReader(message: CteInfo, reader: jspb.BinaryReader): CteInfo;
}

export namespace CteInfo {
  export type AsObject = {
    name: string,
    columnsList: Array<string>,
    bodySql: string,
    referencedTablesList: Array<string>,
  }
}

export class ExtractCtesOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  clearCtesList(): void;
  getCtesList(): Array<CteInfo>;
  setCtesList(value: Array<CteInfo>): void;
  addCtes(value?: CteInfo, index?: number): CteInfo;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractCtesOutput.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractCtesOutput): ExtractCtesOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractCtesOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractCtesOutput;
  static deserializeBinaryFromReader(message: ExtractCtesOutput, reader: jspb.BinaryReader): ExtractCtesOutput;
}

export namespace ExtractCtesOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    ctesList: Array<CteInfo.AsObject>,
  }
}

export class OrderByItem extends jspb.Message {
  getExpression(): string;
  setExpression(value: string): void;

  getDirection(): string;
  setDirection(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): OrderByItem.AsObject;
  static toObject(includeInstance: boolean, msg: OrderByItem): OrderByItem.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: OrderByItem, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): OrderByItem;
  static deserializeBinaryFromReader(message: OrderByItem, reader: jspb.BinaryReader): OrderByItem;
}

export namespace OrderByItem {
  export type AsObject = {
    expression: string,
    direction: string,
  }
}

export class LimitInfo extends jspb.Message {
  getHasLimit(): boolean;
  setHasLimit(value: boolean): void;

  getRowCount(): number;
  setRowCount(value: number): void;

  getHasOffset(): boolean;
  setHasOffset(value: boolean): void;

  getOffset(): number;
  setOffset(value: number): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): LimitInfo.AsObject;
  static toObject(includeInstance: boolean, msg: LimitInfo): LimitInfo.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: LimitInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): LimitInfo;
  static deserializeBinaryFromReader(message: LimitInfo, reader: jspb.BinaryReader): LimitInfo;
}

export namespace LimitInfo {
  export type AsObject = {
    hasLimit: boolean,
    rowCount: number,
    hasOffset: boolean,
    offset: number,
  }
}

export class ExtractOrderGroupLimitOutput extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  hasError(): boolean;
  clearError(): void;
  getError(): SqlParseError | undefined;
  setError(value?: SqlParseError): void;

  clearGroupByList(): void;
  getGroupByList(): Array<string>;
  setGroupByList(value: Array<string>): void;
  addGroupBy(value: string, index?: number): string;

  clearOrderByList(): void;
  getOrderByList(): Array<OrderByItem>;
  setOrderByList(value: Array<OrderByItem>): void;
  addOrderBy(value?: OrderByItem, index?: number): OrderByItem;

  hasLimit(): boolean;
  clearLimit(): void;
  getLimit(): LimitInfo | undefined;
  setLimit(value?: LimitInfo): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractOrderGroupLimitOutput.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractOrderGroupLimitOutput): ExtractOrderGroupLimitOutput.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractOrderGroupLimitOutput, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractOrderGroupLimitOutput;
  static deserializeBinaryFromReader(message: ExtractOrderGroupLimitOutput, reader: jspb.BinaryReader): ExtractOrderGroupLimitOutput;
}

export namespace ExtractOrderGroupLimitOutput {
  export type AsObject = {
    valid: boolean,
    error?: SqlParseError.AsObject,
    groupByList: Array<string>,
    orderByList: Array<OrderByItem.AsObject>,
    limit?: LimitInfo.AsObject,
  }
}

